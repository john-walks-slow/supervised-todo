/**
 * @enum {string} TaskStatus
 * @description 任务的当前状态。
 */
export enum TaskStatus {
  Pending = 'pending',      // 待处理
  InProgress = 'in-progress', // 进行中
  Completed = 'completed',    // 已完成
}

/**
 * @interface TaskList
 * @description 任务列表的接口。
 * @property {string} id - 任务列表的唯一标识符。
 * @property {string} title - 任务列表的标题。
 * @property {number} createdAt - 任务列表的创建时间戳。
 */
export interface TaskList {
  id: string;
  title: string;
  createdAt: number;
}

/**
 * @interface Task
 * @description 单个任务的接口。
 * @property {string} id - 任务的唯一标识符。
 * @property {string} listId - 任务所属列表的ID。
 * @property {string} title - 任务的标题。
 * @property {TaskStatus} status - 任务的当前状态。
 * @property {number} estimatedTime - 任务的预计完成时间（分钟）。
 * @property {number} actualTime - 任务的实际已耗时间（秒）。
 * @property {number} createdAt - 任务的创建时间戳。
 * @property {string} [commitment] - 用户为专注会话声明的意图。
 * @property {string | null} parentId - 父任务的ID，如果为顶级任务则为null。
 * @property {number} order - 任务在列表中的排序顺序。
 * @property {boolean} [isCollapsed] - 子任务是否被折叠（隐藏）。
 * @property {number} [lastStarted] - 任务上次开始计时的时间戳。
 */
export interface Task {
  id: string;
  listId: string;
  title: string;
  status: TaskStatus;
  estimatedTime: number; // in minutes
  actualTime: number; // in seconds
  createdAt: number;
  commitment?: string; // The user's declared focus for the work session
  parentId: string | null; // For sub-tasks
  order: number; // For drag-and-drop ordering
  isCollapsed?: boolean; // For toggling sub-task visibility
  lastStarted?: number; // timestamp
}

/**
 * @enum {string} AIAction
 * @description AI监督器可以执行的操作类型。
 */
export enum AIAction {
  Split = 'split', // 拆分任务
  Edit = 'edit',   // 编辑任务
}

/**
 * @interface SupervisorToolCall
 * @description AI监督器建议的工具调用详情。
 * @property {string} name - 要调用的工具函数名称。
 * @property {{ [key: string]: any }} args - 传递给工具函数的参数。
 */
export interface SupervisorToolCall {
    name: string;
    args: { [key: string]: any }; // 使用索引签名以允许灵活的参数
}

/**
 * @interface SupervisorAction
 * @description AI监督器建议的一个完整操作，包括理由和工具调用。
 * @property {string} rationale - AI提出此操作的理由。
 * @property {SupervisorToolCall} toolCall - 具体的工具调用详情。
 */
export interface SupervisorAction {
    rationale: string;
    toolCall: SupervisorToolCall;
}

/**
 * @interface ChatMessage
 * @description 聊天消息的接口。
 * @property {string} id - 消息的唯一标识符。
 * @property {string} text - 消息内容。
 * @property {'user' | 'ai'} sender - 消息发送者。
 * @property {number} timestamp - 消息发送的时间戳。
 * @property {boolean} [isLoading] - 消息是否正在加载中。
 * @property {SupervisorAction} [proposedAction] - 如果AI建议了操作，则为该操作的详情。
 * @property {'pending' | 'accepted' | 'rejected'} [actionState] - AI建议操作的状态。
 */
export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: number;
    isLoading?: boolean;
    proposedAction?: SupervisorAction;
    actionState?: 'pending' | 'accepted' | 'rejected';
}

/**
 * @typedef {'standard' | 'strict' | 'relentless' | 'custom'} SupervisionLevel
 * @description 监督器的预设级别。
 */
export type SupervisionLevel = 'standard' | 'strict' | 'relentless' | 'custom';
/**
 * @typedef {'fair' | 'demanding' | 'harsh'} SupervisorTone
 * @description 监督器的语气。
 */
export type SupervisorTone = 'fair' | 'demanding' | 'harsh';

/**
 * @interface Settings
 * @description 应用的全局设置接口。
 * @property {'light' | 'dark' | 'system'} theme - 应用的主题设置。
 * @property {boolean} showCompletedTasks - 是否在列表中显示已完成任务。
 * @property {SupervisionLevel} supervisionLevel - 监督器的预设级别。
 * @property {SupervisorTone} supervisorTone - 监督器的语气（自定义模式下）。
 * @property {boolean} challengeEstimates - 是否挑战过高的预估时间。
 * @property {boolean} enforceSpecificity - 是否强制任务具体性。
 * @property {number} progressCheckInterval - 任务进行中检查的间隔（分钟，0为禁用）。
 * @property {boolean} shameMode - 是否启用羞耻模式（严厉反馈）。
 * @property {number} interventionInterval - 监督器介入检查的频率（秒）。
 * @property {number} idleTimeoutSeconds - 触发介入前的空闲时间（秒）。
 * @property {number} overdueThresholdPercent - 超出预计时间百分比时触发介入。
 * @property {number | null} snoozeUntil - 静默模式结束的时间戳，如果未静默则为null。
 * @property {number} snoozeDurationMinutes - 静默模式的持续时间（分钟）。
 */
export interface Settings {
  // General App Settings
  theme: 'light' | 'dark' | 'system';
  showCompletedTasks: boolean;

  // Supervisor Settings
  supervisionLevel: SupervisionLevel;
  
  // Granular settings for 'custom' mode
  supervisorTone: SupervisorTone;
  challengeEstimates: boolean;
  enforceSpecificity: boolean;
  progressCheckInterval: number; // in minutes, 0 for disabled
  shameMode: boolean;
  
  // Intervention timing
  interventionInterval: number; // in seconds
  idleTimeoutSeconds: number; // How many seconds of inactivity triggers an intervention.
  overdueThresholdPercent: number; // At what percentage of estimated time to intervene (e.g., 80 means 80%).

  // Snooze feature
  snoozeUntil: number | null; // Timestamp when snooze ends, or null if not snoozed
  snoozeDurationMinutes: number; // Configurable duration for snooze
}