import React from 'react';
import type { Task, AIAction } from '../types/types';
import { TodoItem } from './TodoItem';
import { TaskStatus } from '../types/types';

/**
 * @typedef {Object} DropIndicator
 * @property {string} taskId - 目标任务的ID。
 * @property {'before' | 'after' | 'on'} position - 拖放位置相对于目标任务。
 */
type DropIndicator = { taskId: string; position: 'before' | 'after' | 'on' } | null;

/**
 * @interface TodoListProps
 * @description TodoList组件的属性接口。
 * @property {Task[]} tasks - 要显示的全部任务数组。
 * @property {(id: string) => void} onToggleComplete - 切换任务完成状态的回调函数。
 * @property {(id: string) => void} onDelete - 删除任务的回调函数。
 * @property {(id: string) => void} onTimerToggle - 切换任务计时器的回调函数。
 * @property {(id: string, updates: { title?: string, estimatedTime?: number }) => void} onUpdateTask - 更新任务信息的回调函数。
 * @property {(task: Task, action: AIAction) => void} onAIAssistantRequest - 请求AI助理进行操作的回调函数。
 * @property {(e: React.DragEvent, taskId: string) => void} onDragStart - 拖拽开始事件的回调函数。
 * @property {(e: React.DragEvent, targetTaskId: string) => void} onDrop - 拖拽放置事件的回调函数。
 * @property {(e: React.DragEvent, taskId: string) => void} onDragOver - 拖拽悬停事件的回调函数。
 * @property {(e: React.DragEvent) => void} onDragEnd - 拖拽结束事件的回调函数。
 * @property {DropIndicator} dropIndicator - 拖拽指示器状态。
 * @property {string | null} draggedTaskId - 当前被拖拽任务的ID。
 * @property {(id: string) => void} onToggleCollapse - 切换子任务折叠状态的回调函数。
 * @property {string | null} preppingTaskId - 正在准备中的任务ID。
 * @property {(taskId: string, commitment: string) => void} onCommit - 提交任务承诺并开始的回调函数。
 * @property {() => void} onCancelPrep - 取消任务准备状态的回调函数。
 * @property {boolean} showCompletedTasks - 是否显示已完成任务。
 */
interface TodoListProps {
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onTimerToggle: (id: string) => void;
  onUpdateTask: (id: string, updates: { title?: string, estimatedTime?: number }) => void;
  onAIAssistantRequest: (task: Task, action: AIAction) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDrop: (e: React.DragEvent, targetTaskId: string) => void;
  onDragOver: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  dropIndicator: DropIndicator;
  draggedTaskId: string | null;
  onToggleCollapse: (id: string) => void;
  preppingTaskId: string | null;
  onCommit: (taskId: string, commitment: string) => void;
  onCancelPrep: () => void;
  showCompletedTasks: boolean;
}

/**
 * @interface TaskListRecursiveProps
 * @description 递归任务列表组件的属性接口。
 * @extends TodoListProps - 继承TodoListProps的所有属性。
 * @property {string | null} parentId - 当前任务列表的父任务ID（顶层任务为null）。
 * @property {Task[]} allTasks - 包含所有任务的完整数组。
 */
interface TaskListRecursiveProps extends TodoListProps {
    parentId: string | null;
    allTasks: Task[];
}

/**
 * @component TaskListRecursive
 * @description 递归渲染任务列表的辅助组件，用于处理嵌套子任务的显示。
 * @param {TaskListRecursiveProps} props - 组件属性。
 * @returns {React.FC<TaskListRecursiveProps>} 递归任务列表的JSX元素。
 */
const TaskListRecursive: React.FC<TaskListRecursiveProps> = (props) => {
    const { parentId, allTasks, showCompletedTasks } = props;
    
    const childTasks = allTasks.filter(task => task.parentId === parentId);
    
    const items = childTasks
        .filter(task => showCompletedTasks || task.status !== TaskStatus.Completed)
        .sort((a, b) => a.order - b.order);
    
    const parentTask = allTasks.find(t => t.id === parentId);
    if (parentTask?.isCollapsed) {
        return null;
    }

    if (items.length === 0 && parentId !== null) return null;

    return (
        <ul className={`space-y-3 ${parentId ? 'pl-6 mt-3' : 'px-4 sm:px-6 py-4'}`}>
            {items.map((task: Task) => (
                <React.Fragment key={task.id}>
                    <TodoItem
                        task={task}
                        hasChildren={allTasks.some(t => t.parentId === task.id)}
                        onToggleComplete={props.onToggleComplete}
                        onDelete={props.onDelete}
                        onTimerToggle={props.onTimerToggle}
                        onUpdateTask={props.onUpdateTask}
                        onAIAssistantRequest={props.onAIAssistantRequest}
                        onDragStart={props.onDragStart}
                        onDrop={props.onDrop}
                        onDragOver={props.onDragOver}
                        onDragEnd={props.onDragEnd}
                        dropIndicator={props.dropIndicator}
                        isDragging={props.draggedTaskId === task.id}
                        onToggleCollapse={props.onToggleCollapse}
                        isPrepping={props.preppingTaskId === task.id}
                        onCommit={props.onCommit}
                        onCancelPrep={props.onCancelPrep}
                    />
                    <TaskListRecursive {...props} parentId={task.id} />
                </React.Fragment>
            ))}
        </ul>
    );
}

/**
 * @component TodoList
 * @description 待办事项列表组件，负责渲染所有任务（包括子任务），并显示空状态信息。
 * @param {TodoListProps} props - 组件属性。
 * @returns {React.FC<TodoListProps>} 待办事项列表的JSX元素。
 */
export const TodoList: React.FC<TodoListProps> = (props) => {
  const visibleTaskCount = props.showCompletedTasks 
    ? props.tasks.length 
    : props.tasks.filter(t => t.status !== TaskStatus.Completed).length;

  if (visibleTaskCount === 0) {
    return (
      <div className="flex-grow flex items-center justify-center text-center py-16 px-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-500 dark:text-slate-400">
            {props.tasks.length > 0 ? '所有任务已完成。做得好。' : '你的任务列表很干净。'}
          </h2>
          <p className="text-slate-400 dark:text-slate-500 mt-2">
             {props.tasks.length > 0 ? '你可以在设置中查看它们。' : '在下方添加一个新任务即可开始。'}
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex-grow overflow-y-auto">
        <TaskListRecursive {...props} parentId={null} allTasks={props.tasks} />
    </div>
  );
};