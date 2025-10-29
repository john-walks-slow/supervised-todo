import { useState, useEffect, useCallback, useRef } from 'react';
import type { Task } from '../types/types';
import { TaskStatus } from '../types/types';

/**
 * @interface UseTimerProps
 * @description `useTimer` hook 的属性接口。
 * @property {(taskId: string) => void} onTick - 每秒触发一次，用于更新任务实际耗时。
 * @property {Task[]} tasks - 当前所有任务的数组。
 * @property {(id: string, updates: Partial<Task>) => void} updateTask - 更新任务属性的回调函数。
 */
interface UseTimerProps {
  onTick: (taskId: string) => void;
  tasks: Task[];
  updateTask: (id: string, updates: Partial<Task>) => void;
}

/**
 * @function useTimer
 * @description 管理任务计时器逻辑的自定义Hook。
 *              包括启动、暂停计时器，以及处理任务的“准备中”状态（用户提交承诺）。
 * @param {UseTimerProps} props - Hook的属性。
 * @returns {{
 *   activeTimerTaskId: string | null,
 *   preppingTaskId: string | null,
 *   handleTimerToggle: (taskId: string) => void,
 *   handleCommitAndStart: (taskId: string, commitment: string) => void,
 *   handleCancelPrep: () => void,
 * }} 包含计时器状态和操作的SatefulObject。
 */
export const useTimer = ({ onTick, tasks, updateTask }: UseTimerProps) => {
  const [activeTimerTaskId, setActiveTimerTaskId] = useState<string | null>(null);
  const [preppingTaskId, setPreppingTaskId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  /**
   * 停止当前运行的计时器。
   */
  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (activeTimerTaskId) {
        updateTask(activeTimerTaskId, { status: TaskStatus.Pending });
    }
    setActiveTimerTaskId(null);
  }, [activeTimerTaskId, updateTask]);

  /**
   * 副作用：当 activeTimerTaskId 变化时，启动或停止计时器。
   */
  useEffect(() => {
    if (activeTimerTaskId) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        onTick(activeTimerTaskId);
      }, 1000);
    } else {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }
    // 清理函数
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeTimerTaskId, onTick]);

  /**
   * 切换任务计时器的状态（启动/暂停/进入准备状态）。
   * @param {string} taskId - 要操作的任务ID。
   */
  const handleTimerToggle = useCallback((taskId: string) => {
    const task = tasks.find((t: Task) => t.id === taskId);
    if (!task || task.status === TaskStatus.Completed) return;

    if (activeTimerTaskId === taskId || preppingTaskId === taskId) {
      // 暂停或取消准备
      stopTimer();
      setPreppingTaskId(null);
    } else {
      // 开始准备状态
      if(activeTimerTaskId) {
        updateTask(activeTimerTaskId, { status: TaskStatus.Pending }); // 暂停之前的任务
      }
      stopTimer(); // 停止任何其他活动的计时器
      updateTask(taskId, { lastStarted: Date.now() }); // 记录开始时间
      setPreppingTaskId(taskId); // 进入准备状态
    }
  }, [activeTimerTaskId, preppingTaskId, tasks, stopTimer, updateTask]);
  
  /**
   * 提交承诺并启动任务计时器。
   * @param {string} taskId - 要提交承诺并启动的任务ID。
   * @param {string} commitment - 用户为任务声明的承诺。
   */
  const handleCommitAndStart = (taskId: string, commitment: string) => {
    updateTask(taskId, { commitment, status: TaskStatus.InProgress });
    setPreppingTaskId(null);
    setActiveTimerTaskId(taskId);
  };
  
  /**
   * 取消任务的准备状态。
   */
  const handleCancelPrep = useCallback(() => {
    setPreppingTaskId(null);
  }, []);

  /**
   * 副作用：如果活动任务完成或被删除，则停止计时器。
   */
  useEffect(() => {
    if (activeTimerTaskId) {
        const activeTask = tasks.find((t: Task) => t.id === activeTimerTaskId);
        if (!activeTask || activeTask.status === TaskStatus.Completed) {
            stopTimer();
        }
    }
  }, [tasks, activeTimerTaskId, stopTimer]);


  return {
    activeTimerTaskId,
    preppingTaskId,
    handleTimerToggle,
    handleCommitAndStart,
    handleCancelPrep,
  };
};