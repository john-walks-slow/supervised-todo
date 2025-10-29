import React from 'react';
import { TodoList } from '../components/TodoList';
import { NewTaskForm } from '../components/AddTodoForm';
import type { Task, AIAction, Settings } from '../types/types';

/**
 * @interface TaskListContainerProps
 * @description TaskListContainer组件的属性接口。
 * @property {Task[]} tasks - 当前显示的任务数组。
 * @property {(title: string, estimatedTime: number) => void} onAddTask - 添加新任务的回调函数。
 * @property {(id: string) => void} onToggleComplete - 切换任务完成状态的回调函数。
 * @property {(id: string) => void} onDelete - 删除任务的回调函数。
 * @property {(id: string) => void} onTimerToggle - 切换任务计时器的回调函数。
 * @property {(id: string, updates: { title?: string; estimatedTime?: number }) => void} onUpdateTask - 更新任务信息的回调函数。
 * @property {(task: Task, action: AIAction) => void} onAIAssistantRequest - 请求AI助理进行操作的回调函数。
 * @property {(id: string) => void} onToggleCollapse - 切换子任务折叠状态的回调函数。
 * @property {string | null} preppingTaskId - 正在准备中的任务ID。
 * @property {(taskId: string, commitment: string) => void} onCommit - 提交任务承诺并开始的回调函数。
 * @property {() => void} onCancelPrep - 取消任务准备状态的回调函数。
 * @property {{ draggedTaskId: string | null; dropIndicator: { taskId: string; position: 'before' | 'after' | 'on'; } | null; onDragStart: (e: React.DragEvent, taskId: string) => void; onDragOver: (e: React.DragEvent, taskId: string) => void; onDragEnd: (e: React.DragEvent) => void; onDrop: (e: React.DragEvent, targetTaskId: string) => void; }} dndProps - 拖放操作相关的属性和回调函数。
 * @property {Settings} settings - 应用的设置。
 */
interface TaskListContainerProps {
  tasks: Task[];
  onAddTask: (title: string, estimatedTime: number) => void;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onTimerToggle: (id: string) => void;
  onUpdateTask: (id: string, updates: { title?: string; estimatedTime?: number }) => void;
  onAIAssistantRequest: (task: Task, action: AIAction) => void;
  onToggleCollapse: (id: string) => void;
  preppingTaskId: string | null;
  onCommit: (taskId: string, commitment: string) => void;
  onCancelPrep: () => void;
  dndProps: {
    draggedTaskId: string | null;
    dropIndicator: { taskId: string; position: 'before' | 'after' | 'on'; } | null;
    onDragStart: (e: React.DragEvent, taskId: string) => void;
    onDragOver: (e: React.DragEvent, taskId: string) => void;
    onDragEnd: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent, targetTaskId: string) => void;
  };
  settings: Settings;
}

/**
 * @component TaskListContainer
 * @description 任务列表和新任务表单的容器组件，负责整合并传递必要的props。
 * @param {TaskListContainerProps} props - 组件属性。
 * @returns {React.FC<TaskListContainerProps>} 任务列表容器的JSX元素。
 */
export const TaskListContainer: React.FC<TaskListContainerProps> = ({
  tasks,
  onAddTask,
  onToggleComplete,
  onDelete,
  onTimerToggle,
  onUpdateTask,
  onAIAssistantRequest,
  onToggleCollapse,
  preppingTaskId,
  onCommit,
  onCancelPrep,
  dndProps,
  settings,
}) => {
  return (
    <div className="flex flex-col min-h-0 h-full">
      <TodoList
        tasks={tasks}
        onToggleComplete={onToggleComplete}
        onDelete={onDelete}
        onTimerToggle={onTimerToggle}
        onUpdateTask={onUpdateTask}
        onAIAssistantRequest={onAIAssistantRequest}
        onToggleCollapse={onToggleCollapse}
        preppingTaskId={preppingTaskId}
        onCommit={onCommit}
        onCancelPrep={onCancelPrep}
        draggedTaskId={dndProps.draggedTaskId}
        dropIndicator={dndProps.dropIndicator}
        onDragStart={dndProps.onDragStart}
        onDragOver={dndProps.onDragOver}
        onDragEnd={dndProps.onDragEnd}
        onDrop={dndProps.onDrop}
        showCompletedTasks={settings.showCompletedTasks}
      />
      <NewTaskForm onAddTask={onAddTask} />
    </div>
  );
};