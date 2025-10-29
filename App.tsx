import React, { useState, useEffect } from 'react';
import { useTasks } from './hooks/useTasks';
import { useTimer } from './hooks/useTimer';
import { useSupervisor } from './hooks/useSupervisor';
import { useDragAndDrop } from './hooks/useDragAndDrop';
import { useSettings } from './hooks/useSettings';
import { TaskListContainer } from './containers/TaskListContainer';
import { SupervisorPanel } from './containers/SupervisorPanel';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
// 修复：AIAction在运行时被用作值（枚举），所以不能只作为类型导入。
import { AIAction } from './types/types';
import type { SupervisorAction, TaskList, Task } from './types/types';

/**
 * @component App
 * @description 应用的根组件，负责管理全局状态、路由和主要布局。
 *              整合了任务管理、计时器、AI监督器、拖放和设置功能。
 * @returns {React.FC} 应用的JSX元素。
 */
const App: React.FC = () => {
  const { 
    tasks, 
    taskLists,
    addTask, 
    deleteTask, 
    toggleComplete, 
    updateTask, 
    toggleCollapse, 
    incrementTaskTime, 
    reorderTasks, 
    executeSupervisorAction,
    clearTasks,
    addTaskList,
    updateTaskList,
    deleteTaskList,
    reorderTaskLists,
  } = useTasks();

  const [activeListId, setActiveListId] = useState<string | null>(() => taskLists[0]?.id || null);

  /**
   * 确保始终有一个活动列表被选中。
   * 处理初始加载和活动列表被删除的情况。
   */
  useEffect(() => {
    if (taskLists.length > 0) {
      const activeListExists = taskLists.some((list: TaskList) => list.id === activeListId);
      if (!activeListExists) {
        setActiveListId(taskLists[0].id);
      }
    } else if (activeListId !== null) {
      // 不存在列表，因此没有活动列表
      setActiveListId(null);
    }
  }, [taskLists, activeListId]);


  const { settings, updateSettings } = useSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isSupervisorOpen, setIsSupervisorOpen] = useState<boolean>(true);
  const [hasUnread, setHasUnread] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  const activeList: TaskList | undefined = taskLists.find((list: TaskList) => list.id === activeListId);
  const activeTasks: Task[] = tasks.filter((task: Task) => task.listId === activeListId);

  const {
    preppingTaskId,
    handleTimerToggle,
    handleCommitAndStart,
    handleCancelPrep,
  } = useTimer({ onTick: incrementTaskTime, tasks: activeTasks, updateTask });
  
  const {
    chatHistory,
    isTyping,
    sendMessage,
    setActionState,
    clearChatHistory,
    toggleSnooze,
    isSnoozed,
    snoozeTimeLeft,
  } = useSupervisor({ tasks, taskLists, settings, updateSettings });

  const dndProps = useDragAndDrop({ onDrop: reorderTasks });

  /**
   * 管理应用的主题（亮色/暗色/系统）。
   */
  useEffect(() => {
    const root = window.document.documentElement;
    const isDark = settings.theme === 'dark';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (settings.theme === 'system') {
        root.classList.toggle('dark', prefersDark);
    } else {
        root.classList.toggle('dark', isDark);
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
        if (settings.theme === 'system') {
            root.classList.toggle('dark', mediaQuery.matches);
        }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);

  }, [settings.theme]);

  /**
   * 检查监督器是否有未读消息。
   */
  useEffect(() => {
    if (!isSupervisorOpen) {
        const lastMessage = chatHistory[chatHistory.length - 1];
        if (lastMessage && lastMessage.sender === 'ai' && lastMessage.id !== 'initial') {
            setHasUnread(true);
        }
    }
  }, [chatHistory, isSupervisorOpen]);
  
  /**
   * 切换监督器面板的可见性，并处理未读消息状态。
   */
  const handleToggleSupervisor = () => {
    setIsSupervisorOpen(prev => {
        if (prev) { // 正在关闭
            return false;
        } else { // 正在打开
            setHasUnread(false);
            return true;
        }
    });
  };

  /**
   * 处理接受AI监督器建议的操作。
   * @param {string} messageId - 包含建议的聊天消息ID。
   * @param {SupervisorAction} action - 要执行的监督器操作。
   */
  const handleAcceptAction = (messageId: string, action: SupervisorAction) => {
    executeSupervisorAction(action);
    setActionState(messageId, 'accepted');
  };

  /**
   * 处理拒绝AI监督器建议的操作。
   * @param {string} messageId - 包含建议的聊天消息ID。
   */
  const handleRejectAction = (messageId: string) => {
    setActionState(messageId, 'rejected');
  };

  /**
   * 向AI助理发送任务操作请求。
   * @param {Task} task - 相关的任务对象。
   * @param {AIAction} action - 请求的AI操作类型（拆分或编辑）。
   */
  const handleAIAssistantRequest = (task: Task, action: AIAction) => {
    let message: string = '';
    if (action === AIAction.Split) {
        message = `拆分任务: "${task.title}" (ID: ${task.id})`;
    } else if (action === AIAction.Edit) {
        message = `建议一个更好的任务标题: "${task.title}" (ID: ${task.id})`;
    }
    if (message) {
        sendMessage(message);
        // 如果面板关闭，则打开它以显示AI的回复。
        if (!isSupervisorOpen) {
            setIsSupervisorOpen(true);
            setHasUnread(false);
        }
    }
  };
  
  /**
   * 添加一个新的任务列表。
   * @param {string} title - 新任务列表的标题。
   */
  const handleAddTaskList = (title: string) => {
      const newListId = addTaskList(title);
      setActiveListId(newListId);
      setIsMobileNavOpen(false);
  };
  
  /**
   * 删除一个任务列表。
   * @param {string} listId - 要删除的任务列表ID。
   */
  const handleDeleteList = (listId: string) => {
      if (taskLists.length <= 1) {
          alert("无法删除最后一个任务列表。");
          return;
      }
      // useEffect钩子将自动处理设置新的活动列表ID。
      deleteTaskList(listId);
  };

  return (
    <div className="h-screen w-screen flex bg-slate-100 dark:bg-slate-900 overflow-hidden">
       {/* 移动导航覆盖层 */}
       {isMobileNavOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/50 z-20 lg:hidden" 
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />
       )}

       <Sidebar 
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
          onOpenSettings={() => { setIsSettingsOpen(true); setIsMobileNavOpen(false); }}
          isMobileOpen={isMobileNavOpen}
          taskLists={taskLists}
          activeListId={activeListId}
          onSelectList={(id: string) => { setActiveListId(id); setIsMobileNavOpen(false); }}
          onAddList={handleAddTaskList}
          onUpdateList={updateTaskList}
          onDeleteList={handleDeleteList}
          onReorderLists={reorderTaskLists}
       />
       <div className="flex-1 flex flex-col min-w-0">
          <Header 
            listTitle={activeList?.title || "任务"}
            onToggleSupervisor={handleToggleSupervisor}
            onToggleMobileNav={() => setIsMobileNavOpen(true)}
            isSupervisorOpen={isSupervisorOpen}
            hasUnreadMessages={hasUnread}
          />
          <main className="flex-1 flex overflow-hidden">
            <div className={`flex-1 flex flex-col min-h-0`}>
              <TaskListContainer
                tasks={activeTasks}
                onAddTask={(title: string, est: number) => {
                  if (activeListId) {
                    addTask(title, est, activeListId);
                  } else {
                    console.warn("无法添加任务：没有活动的任务列表。");
                  }
                }}
                onToggleComplete={toggleComplete}
                onDelete={deleteTask}
                onTimerToggle={handleTimerToggle}
                onUpdateTask={updateTask}
                onAIAssistantRequest={handleAIAssistantRequest}
                onToggleCollapse={toggleCollapse}
                preppingTaskId={preppingTaskId}
                onCommit={handleCommitAndStart}
                onCancelPrep={handleCancelPrep}
                dndProps={dndProps}
                settings={settings}
              />
            </div>
            {/* 桌面监督器面板，带滑动过渡 */}
            <div className={`flex-shrink-0 min-h-0 w-full lg:w-[30%] xl:w-[25%] transition-transform duration-300 ease-in-out ${isSupervisorOpen ? 'translate-x-0' : 'translate-x-full'} lg:block hidden`}>
              <SupervisorPanel
                messages={chatHistory}
                onSendMessage={sendMessage}
                isTyping={isTyping}
                onAcceptAction={handleAcceptAction}
                onRejectAction={handleRejectAction}
                onClose={() => setIsSupervisorOpen(false)}
                onToggleSnooze={toggleSnooze}
                isSnoozed={isSnoozed}
                snoozeTimeLeft={snoozeTimeLeft}
              />
            </div>
             {/* 移动端监督器面板，作为带滑动过渡的覆盖层 */}
            {isSupervisorOpen && (
                 <div 
                    className="fixed inset-0 bg-slate-900/50 z-30 flex justify-end animate-fade-in lg:hidden"
                    onClick={() => setIsSupervisorOpen(false)}
                 >
                    <div 
                        className={`w-full max-w-sm h-full transform transition-transform duration-300 ease-in-out ${isSupervisorOpen ? 'translate-x-0' : 'translate-x-full'}`}
                        onClick={(e: React.MouseEvent) => e.stopPropagation()}
                    >
                         <SupervisorPanel
                            messages={chatHistory}
                            onSendMessage={sendMessage}
                            isTyping={isTyping}
                            onAcceptAction={handleAcceptAction}
                            onRejectAction={handleRejectAction}
                            onClose={() => setIsSupervisorOpen(false)}
                            onToggleSnooze={toggleSnooze}
                            isSnoozed={isSnoozed}
                            snoozeTimeLeft={snoozeTimeLeft}
                        />
                    </div>
                 </div>
            )}
          </main>
       </div>
      
      {isSettingsOpen && (
        <SettingsModal 
            settings={settings}
            onSettingsChange={updateSettings}
            onClose={() => setIsSettingsOpen(false)}
            onClearTasks={clearTasks}
            onClearChatHistory={clearChatHistory}
            tasks={tasks}
            chatHistory={chatHistory}
        />
      )}
    </div>
  );
};

export default App;