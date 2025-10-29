import { useState, useEffect, useCallback, useRef } from 'react';
import type { ChatMessage, Task, SupervisorAction, Settings, TaskList } from '../types/types';
import { TaskStatus } from '../types/types';
import { getSupervisorAction } from '../services/geminiService';

/**
 * @interface UseSupervisorProps
 * @description `useSupervisor` hook 的属性接口。
 * @property {Task[]} tasks - 当前所有任务的数组。
 * @property {TaskList[]} taskLists - 当前所有任务列表的数组。
 * @property {Settings} settings - 应用的当前设置。
 * @property {(newSettings: Partial<Settings>) => void} updateSettings - 更新应用设置的回调函数。
 */
interface UseSupervisorProps {
  tasks: Task[];
  taskLists: TaskList[];
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
}

const defaultHistory: ChatMessage[] = [{ id: 'initial', sender: 'ai', text: "报道。我将从现在开始监控你的进度。", timestamp: Date.now() }];

/**
 * @function useSupervisor
 * @description 管理AI监督器行为和聊天历史的自定义Hook。
 *              包括发送消息、处理AI响应、监督器主动介入、静默模式等功能。
 * @param {UseSupervisorProps} props - Hook的属性。
 * @returns {{
 *   chatHistory: ChatMessage[],
 *   isTyping: boolean,
 *   sendMessage: (message: string) => void,
 *   setActionState: (messageId: string, state: 'accepted' | 'rejected') => void,
 *   clearChatHistory: () => void,
 *   toggleSnooze: () => void,
 *   isSnoozed: boolean,
 *   snoozeTimeLeft: string | null,
 * }} 包含监督器状态和相关操作的SatefulObject。
 */
export const useSupervisor = ({ tasks, taskLists, settings, updateSettings }: UseSupervisorProps) => {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const savedHistory = localStorage.getItem('chatHistory');
    try {
      const parsed = savedHistory ? JSON.parse(savedHistory) : [];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (error) {
        console.error("解析本地存储的 chatHistory 失败:", error);
    }
    return defaultHistory;
  });

  const [isTyping, setIsTyping] = useState<boolean>(false);
  const lastInteractionTime = useRef<number>(Date.now());
  const rejectedActionCount = useRef<number>(0);
  const taskStartHistory = useRef<{ taskId: string; time: number }[]>([]);
  const [snoozeTimeLeft, setSnoozeTimeLeft] = useState<string | null>(null);


  // 将聊天历史保存到 localStorage
  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  }, [chatHistory]);

  /**
   * 记录用户交互时间，用于检测空闲状态。
   */
  const handleUserInteraction = useCallback(() => {
    lastInteractionTime.current = Date.now();
    console.debug("用户交互事件：", lastInteractionTime.current);
  }, []);

  // 监听用户交互事件
  useEffect(() => {
    window.addEventListener('mousemove', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    return () => {
      window.removeEventListener('mousemove', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
    };
  }, [handleUserInteraction]);

  // 更新任务开始历史，用于检测任务切换模式
  useEffect(() => {
    const activeTask = tasks.find((t: Task) => t.status === TaskStatus.InProgress);
    if (activeTask && activeTask.lastStarted) {
        const lastHistoryEntry = taskStartHistory.current[taskStartHistory.current.length - 1];
        if (!lastHistoryEntry || lastHistoryEntry.taskId !== activeTask.id) {
            taskStartHistory.current.push({ taskId: activeTask.id, time: activeTask.lastStarted });
            if (taskStartHistory.current.length > 10) { // 限制历史记录大小
                taskStartHistory.current.shift();
            }
            console.debug("任务开始历史更新：", taskStartHistory.current);
        }
    }
  }, [tasks]);

  /**
   * 运行监督器检查，根据当前任务状态和用户行为触发AI介入。
   */
  const runSupervisorCheck = useCallback(async () => {
    const now = Date.now();

    // 静默检查：如果处于静默模式，则跳过主动检查
    if (settings.snoozeUntil && settings.snoozeUntil > now) {
      const timeLeftMs = settings.snoozeUntil - now;
      const minutesLeft = Math.ceil(timeLeftMs / (1000 * 60));
      setSnoozeTimeLeft(`${minutesLeft}分钟`);
      return; // 跳过主动检查
    } else if (settings.snoozeUntil && settings.snoozeUntil <= now) {
      // 静默已过期，清除它
      updateSettings({ snoozeUntil: null });
      setSnoozeTimeLeft(null);
      console.debug("静默已过期。");
    }
    setSnoozeTimeLeft(null); // 未静默或静默已过期

    if (isTyping) {
        console.debug("AI正在打字，跳过新的监督器检查。");
        return; // 防止AI正在打字时触发新的检查
    }

    let triggerReason: string | null = null;
    const activeTask = tasks.find((t: Task) => t.status === TaskStatus.InProgress);
    const pendingTasks = tasks.filter((t: Task) => t.status !== TaskStatus.Completed);
    
    // 1. 模式：任务频繁切换
    const recentStarts = taskStartHistory.current.filter(h => now - h.time < 60000 * 5); // 过去5分钟内的启动
    const uniqueRecentTasks = new Set(recentStarts.map(h => h.taskId));
    if (uniqueRecentTasks.size > 2 && recentStarts.length > 3) { // 确保有足够的切换次数
        triggerReason = "你任务切换过于频繁。这是一种典型的拖延战术。选择一个任务，并全力以赴地专注于它。";
        taskStartHistory.current = []; // 触发后重置
        console.debug("触发原因：任务频繁切换。");
    }

    // 2. 模式：选择性完成（避免困难任务）
    if (!triggerReason && pendingTasks.length > 2) {
        const sortedByTime = [...pendingTasks].filter((t: Task) => t.estimatedTime > 0).sort((a: Task, b: Task) => (b.estimatedTime || 0) - (a.estimatedTime || 0));
        if (sortedByTime.length > 0) {
            const hardestTask = sortedByTime[0];
            if (hardestTask.estimatedTime > 30 && hardestTask.status === TaskStatus.Pending) {
                 const recentlyCompleted = tasks.filter((t: Task) => 
                    t.status === TaskStatus.Completed && 
                    t.createdAt > hardestTask.createdAt && // 确保是硬任务出现后完成的小任务
                    t.estimatedTime > 0 && t.estimatedTime < 15
                 );
                 if (recentlyCompleted.length >= 2) {
                     triggerReason = `我看到你正在完成小任务，却回避最重要的任务：“${hardestTask.title}”。这是低效的。是时候处理真正的工作了。`;
                     console.debug("触发原因：选择性完成，回避困难任务。");
                 }
            }
        }
    }

    // 3. 进度检查
    if (!triggerReason && activeTask && settings.progressCheckInterval > 0) {
        const timeSinceStart = (now - (activeTask.lastStarted || now)) / (1000 * 60); // 单位：分钟
        if (timeSinceStart > settings.progressCheckInterval) {
            triggerReason = `你已经在任务“${activeTask.title}”上工作了超过 ${settings.progressCheckInterval} 分钟。提供一个状态更新。`;
            console.debug("触发原因：进度检查。");
        }
    }

    // 4. 标准触发器（根据设置和随机性）
    const idleThreshold = settings.idleTimeoutSeconds * 1000;
    const overdueRatio = settings.overdueThresholdPercent / 100;

    // 为阈值添加随机抖动，使其不那么可预测
    const effectiveIdleThreshold = idleThreshold * (1 + (Math.random() - 0.5) * 0.2); // +/- 10%
    const effectiveOverdueRatio = overdueRatio * (1 + (Math.random() - 0.5) * 0.2); // +/- 10%

    if (!triggerReason && activeTask && activeTask.estimatedTime > 0 && activeTask.actualTime > 0) {
        const timeRatio = activeTask.actualTime / (activeTask.estimatedTime * 60);
        if (timeRatio > effectiveOverdueRatio) {
           if (timeRatio >= 1) {
            triggerReason = `你已经超出了任务“${activeTask.title}”的预计时间 ${Math.round((timeRatio - 1) * 100)}%。这是不可接受的。有什么耽搁？`;
          } else {
            triggerReason = `你已经花费了任务“${activeTask.title}”预计时间的 ${Math.round(timeRatio * 100)}%。你无法按时完成。集中精力。`;
          }
          console.debug("触发原因：任务超时或接近超时。");
        }
    }
    
    const idleTime = now - lastInteractionTime.current;
    if (!triggerReason && pendingTasks.length > 0 && !activeTask && idleTime > effectiveIdleThreshold) {
      triggerReason = `你已经空闲了 ${Math.round(idleTime / 1000)} 秒，而还有工作要做。别浪费时间了。`;
      console.debug("触发原因：空闲且有待处理任务。");
    } else if (!triggerReason && tasks.length === 0 && idleTime > effectiveIdleThreshold) {
      triggerReason = `任务列表为空，你已经空闲了 ${Math.round(idleTime / 1000)} 秒。这不是休息，这是自满。现在就添加任务。`;
      console.debug("触发原因：空闲且无任务。");
    }

    if (triggerReason) {
      console.debug("监督器已触发，原因：", triggerReason);
      setIsTyping(true);
      const action = await getSupervisorAction(tasks, taskLists, settings, triggerReason, rejectedActionCount.current);
      const aiMessage: ChatMessage = { id: crypto.randomUUID(), sender: 'ai', timestamp: Date.now(), text: '' };
      if (typeof action === 'string') {
        aiMessage.text = action;
      } else {
        aiMessage.text = action.rationale;
        aiMessage.proposedAction = action;
        aiMessage.actionState = 'pending';
      }
      setChatHistory(prev => [...prev, aiMessage]);
      setIsTyping(false);
      lastInteractionTime.current = Date.now();
      if(rejectedActionCount.current > 0) rejectedActionCount.current = 0; // 干预成功后重置拒绝计数
    }
  }, [tasks, taskLists, isTyping, settings, updateSettings]);
  
  // 间隔运行监督器检查
  useEffect(() => {
    let timeoutId: number;
    const runCheckWithJitter = () => {
        runSupervisorCheck();
        const baseInterval = settings.interventionInterval * 1000;
        // 添加随机性：+/- 20% 的抖动到间隔
        const jitter = (Math.random() - 0.5) * baseInterval * 0.4;
        const nextCheck = baseInterval + jitter;
        timeoutId = window.setTimeout(runCheckWithJitter, Math.max(2000, nextCheck)); // 确保最小间隔为2秒
    };

    // 在短暂延迟后开始第一次检查，让应用稳定下来。
    timeoutId = window.setTimeout(runCheckWithJitter, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [runSupervisorCheck, settings.interventionInterval]);


  /**
   * 向AI监督器发送用户消息。
   * @param {string} message - 用户发送的消息内容。
   */
  const sendMessage = useCallback(async (message: string) => {
    handleUserInteraction();
    const userMessage: ChatMessage = { id: crypto.randomUUID(), sender: 'user', text: message, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMessage]);
    setIsTyping(true);
    console.debug("用户发送消息，等待AI回复...");

    // AI将始终响应直接用户消息，即使处于静默模式
    const action = await getSupervisorAction(tasks, taskLists, settings, `用户消息: "${message}"`, rejectedActionCount.current);
    const aiMessage: ChatMessage = { id: crypto.randomUUID(), sender: 'ai', timestamp: Date.now(), text: '' };
    if (typeof action === 'string') {
      aiMessage.text = action;
    } else {
      aiMessage.text = action.rationale;
      aiMessage.proposedAction = action;
      aiMessage.actionState = 'pending';
    }
    setChatHistory(prev => [...prev, aiMessage]);
    setIsTyping(false);
    console.debug("AI已回复用户消息。");
  }, [tasks, taskLists, settings, handleUserInteraction]);

  /**
   * 设置AI建议操作的状态（已接受/已拒绝）。
   * @param {string} messageId - 包含建议的聊天消息ID。
   * @param {'accepted' | 'rejected'} state - 操作的新状态。
   */
  const setActionState = useCallback((messageId: string, state: 'accepted' | 'rejected') => {
    handleUserInteraction();
    if(state === 'rejected') {
        rejectedActionCount.current += 1;
        console.debug(`操作 ${messageId} 已拒绝。拒绝计数：${rejectedActionCount.current}`);
    } else {
        console.debug(`操作 ${messageId} 已接受。`);
    }
    setChatHistory(prev => prev.map(msg => msg.id === messageId ? { ...msg, actionState: state } : msg));
  }, [handleUserInteraction]);

  /**
   * 清除聊天历史记录，恢复到默认初始消息。
   */
  const clearChatHistory = useCallback(() => {
    setChatHistory(defaultHistory);
    rejectedActionCount.current = 0; // 清除历史记录时重置拒绝计数
    console.debug("聊天历史已清除。");
  }, []);

  /**
   * 切换AI监督器静默模式。
   */
  const toggleSnooze = useCallback(() => {
    const now = Date.now();
    if (settings.snoozeUntil && settings.snoozeUntil > now) {
      // 当前处于静默模式，解除静默
      updateSettings({ snoozeUntil: null });
      setSnoozeTimeLeft(null);
      const unsnoozeMessage: ChatMessage = {
          id: crypto.randomUUID(),
          sender: 'ai',
          text: "好了，不再“小睡”了。我已回归岗位。别让我失望。",
          timestamp: Date.now(),
      };
      setChatHistory(prev => [...prev, unsnoozeMessage]);
      console.debug("监督器已解除静默。");
    } else {
      // 未静默，激活静默模式
      const snoozeEndTime = now + settings.snoozeDurationMinutes * 60 * 1000;
      updateSettings({ snoozeUntil: snoozeEndTime });
      // 立即发送监督器消息，表明进入静默模式
      const snoozeMessage: ChatMessage = {
          id: crypto.randomUUID(),
          sender: 'ai',
          text: `好吧。我将暂停主动介入 ${settings.snoozeDurationMinutes} 分钟。别以为这意味着你可以逃脱。`,
          timestamp: Date.now(),
      };
      setChatHistory(prev => [...prev, snoozeMessage]);
      console.debug(`监督器已静默 ${settings.snoozeDurationMinutes} 分钟。`);
    }
  }, [settings.snoozeUntil, settings.snoozeDurationMinutes, updateSettings, setChatHistory]);

  const isSnoozed: boolean = !!(settings.snoozeUntil && settings.snoozeUntil > Date.now());

  // 如果处于静默模式，每秒更新静默剩余时间
  useEffect(() => {
      let interval: number | null = null;
      if (isSnoozed) {
          interval = window.setInterval(() => {
              const now = Date.now();
              const timeLeftMs = (settings.snoozeUntil || now) - now;
              if (timeLeftMs > 0) {
                  const minutesLeft = Math.ceil(timeLeftMs / (1000 * 60));
                  setSnoozeTimeLeft(`${minutesLeft}分钟`);
              } else {
                  updateSettings({ snoozeUntil: null }); // 静默过期
                  setSnoozeTimeLeft(null);
                  console.debug("静默计时结束。");
              }
          }, 1000);
      } else {
          setSnoozeTimeLeft(null);
      }
      return () => {
        if (interval) clearInterval(interval);
      };
  }, [isSnoozed, settings.snoozeUntil, updateSettings]);

  return {
    chatHistory,
    isTyping,
    sendMessage,
    setActionState,
    clearChatHistory,
    toggleSnooze,
    isSnoozed,
    snoozeTimeLeft,
  };
};