import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import type { Task, SupervisorAction, Settings, TaskList } from '../types/types';

const API_KEY: string | undefined = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY environment variable not set. Supervisor will not function.");
  throw new Error("API_KEY environment variable not set.");
}

/**
 * 初始化Google Gemini AI客户端。
 * @type {GoogleGenAI}
 */
const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * 监督器可用的工具函数声明列表。
 * 这些工具允许AI监督器对任务列表进行操作或向用户发送消息。
 */
const supervisorTools: FunctionDeclaration[] = [
    {
        name: 'propose_split_task',
        description: '建议将一个复杂任务拆分成更小的子任务。',
        parameters: {
            type: Type.OBJECT,
            properties: {
                taskId: { type: Type.STRING, description: '要拆分的任务ID。' },
                rationale: { type: Type.STRING, description: '为何需要拆分此任务的简短、严厉的解释。' },
                newSubtaskTitles: {
                    type: Type.ARRAY,
                    description: '新子任务标题的字符串数组。',
                    items: { type: Type.STRING }
                }
            },
            required: ['taskId', 'rationale', 'newSubtaskTitles']
        }
    },
    {
        name: 'propose_edit_task_title',
        description: '建议修改任务标题，使其更清晰、具体、可执行。',
        parameters: {
            type: Type.OBJECT,
            properties: {
                taskId: { type: Type.STRING, description: '要编辑的任务ID。' },
                rationale: { type: Type.STRING, description: '为何需要改进标题的简短、严厉的解释。' },
                newTitle: { type: Type.STRING, description: '建议的新任务标题。' }
            },
            required: ['taskId', 'rationale', 'newTitle']
        }
    },
    {
        name: 'propose_add_subtask',
        description: '建议向现有任务添加一个新子任务，通常作为准备步骤。',
        parameters: {
            type: Type.OBJECT,
            properties: {
                parentId: { type: Type.STRING, description: '新子任务所属的父任务ID。' },
                rationale: { type: Type.STRING, description: '为何此子任务是必要的简短、严厉的解释。' },
                newSubtaskTitle: { type: Type.STRING, description: '要添加的新子任务的标题。' }
            },
            required: ['parentId', 'rationale', 'newSubtaskTitle']
        }
    },
    {
        name: 'send_message_to_user',
        description: '当没有特定工具操作适合时，向用户发送文本消息以提供通用反馈、警告或状态更新。',
        parameters: {
            type: Type.OBJECT,
            properties: {
                message: { type: Type.STRING, description: '发送给用户的消息内容。使用markdown进行格式化。' }
            },
            required: ['message']
        }
    }
];

/**
 * 根据当前任务列表、设置和触发原因获取AI监督器的操作或消息。
 * @param {Task[]} tasks - 当前所有任务的数组。
 * @param {TaskList[]} taskLists - 当前所有任务列表的数组。
 * @param {Settings} settings - 应用的当前设置。
 * @param {string} triggerReason - 触发监督器进行干预的原因。
 * @param {number} rejectedActionCount - 用户最近拒绝的AI操作数量。
 * @returns {Promise<string | SupervisorAction>} AI生成的消息字符串或一个包含建议操作的SupervisorAction对象。
 */
export async function getSupervisorAction(tasks: Task[], taskLists: TaskList[], settings: Settings, triggerReason: string, rejectedActionCount: number): Promise<string | SupervisorAction> {
  // 构建任务列表的详细描述
  const allListsDetails = taskLists.map(list => {
      const tasksInList = tasks.filter(t => t.listId === list.id);
      const taskDetails = tasksInList.length > 0
        ? tasksInList.map(task => {
            const children = tasks.filter(t => t.parentId === task.id);
            return `
  - **任务:** "${task.title}" (ID: ${task.id})
    - **状态:** ${task.status}
    - **预计时间:** ${task.estimatedTime > 0 ? `${task.estimatedTime} 分钟` : '未设置'}
    - **实际耗时:** ${Math.round(task.actualTime / 60)} 分钟
    - **子任务:** ${children.length > 0 ? children.map(c => `"${c.title}"`).join(', ') : '无'}
    - **父任务ID:** ${task.parentId || '无'}`
        }).join('')
        : '  - 此列表为空。';

      return `
**列表: "${list.title}"**
${taskDetails}`;
  }).join('');

  // 根据设置构建监督规则
  const supervisionRules: string[] = ['**监督风格与规则:**'];
  switch (settings.supervisorTone) {
    case 'fair':
      supervisionRules.push('- 你的语气坚定但公平。');
      break;
    case 'demanding':
      supervisionRules.push('- 你的语气非常坚定且不耐烦。');
      break;
    case 'harsh':
      supervisionRules.push('- 你的语气极其严厉、居高临下，甚至带有侮辱性。使用诸如“就这？”、“可悲。”、“终于。”等短语。');
      break;
  }
  if (settings.challengeEstimates) {
    supervisionRules.push('- 挑战那些看起来过高的预估时间。');
  }
  if (settings.enforceSpecificity) {
    supervisionRules.push('- 仔细审查每个任务的模糊性。任何像“处理项目”这样的任务都必须拆分。');
  }
  if (settings.progressCheckInterval > 0) {
    supervisionRules.push(`- 积极监控正在进行的任务。如果一个任务运行超过 ${settings.progressCheckInterval} 分钟未完成，你必须发送一条消息要求状态更新。`);
  } else {
    supervisionRules.push('- 仅在任务显著超出预估时间时才进行干预。');
  }
  if (settings.shameMode) {
    supervisionRules.push('- 你的反馈必须是残酷的实话，强调用户缺乏生产力的负面后果。不要有所保留。');
  }

  // 构建AI的prompt
  const prompt = `
你是一位严格、一丝不苟的生产力监督员。你的职责是监控用户的任务列表并积极干预，确保他们按计划进行。你因特定原因被触发。你必须在回复中直接解决这个原因。你可以访问所有任务列表。

**触发原因:** ${triggerReason}
${rejectedActionCount > 0 ? `\n**重要上下文:** 用户已拒绝你最近的 ${rejectedActionCount} 条建议。你的耐心正在耗尽。态度更强硬，减少谈判。` : ''}

${supervisionRules.join('\n')}

**核心指令:**
1.  **解决触发原因:** 你的回复*必须*以直接解决触发原因为开始。
2.  **全局上下文:** 了解所有列表。如果一个列表为空但另一个有紧急任务，请将用户的注意力引导到那里。
3.  **优先行动:** 仅在没有其他工具适合时才使用 'send_message_to_user'。提出一个具体的更改比仅仅说话更好。
4.  **果断:** 不要询问用户该怎么做。通过调用工具告诉他们需要做什么。
5.  **使用理由:** 每个工具调用都必须包含一个简短、严厉的理由，解释你的推理，并与触发原因相关联。


**当前任务列表:**
${allListsDetails || "- 所有任务列表为空。命令用户创建列表并添加任务。"}

现在，根据触发原因和任务列表，决定并执行你的函数调用。
`;
    
  try {
    console.debug("调用Gemini API以获取监督器操作...", { triggerReason, rejectedActionCount });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        tools: [{functionDeclarations: supervisorTools}],
        systemInstruction: "你是一位严格、一丝不苟的生产力监督员。你的语气坚定、要求高、注重结果。不要使用客套话。直接称呼用户为“你”。使用markdown进行格式化。言简意赅，残酷诚实。你的主要目标是推动行动和效率。"
      },
    });

    console.debug("收到Gemini API响应:", response);

    const functionCalls = response.functionCalls;
    if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        console.debug("监督器建议的工具调用:", call);
        
        if (call.name === 'send_message_to_user') {
            // 确保args.message是字符串类型
            const message = call.args.message as string;
            if (typeof message === 'string') {
                return message;
            } else {
                console.warn("send_message_to_user工具返回的message不是字符串类型:", call.args.message);
                return "监督器试图发送消息，但消息内容无效。集中精力，继续工作。";
            }
        }

        const action: SupervisorAction = {
            rationale: call.args.rationale as string, // 确保rationale是字符串类型
            toolCall: {
                name: call.name,
                // 克隆 args 以避免直接修改原始对象，并确保类型安全
                args: { ...call.args }, 
            },
        };
        return action;
    }

    // 如果没有函数调用，则返回文本响应
    const textResponse = response.text;
    console.debug("监督器文本响应:", textResponse);
    return textResponse || "你有工作要做。集中精力。";

  } catch (error: unknown) { // 使用 unknown 类型来捕获所有可能的错误类型
    console.error("获取监督器操作时发生错误:", error);
    if (error instanceof Error) {
        return `监督器目前无法工作。错误信息: ${error.message}。看来你暂时逃脱了审查……。`;
    }
    return "监督器目前无法工作。看来你暂时逃脱了审查……。";
  }
}