import React, { useMemo, useState, useRef, useEffect } from 'react';
import type { Task } from '../types/types';
import { TaskStatus } from '../types/types';
import { CircleIcon, CheckCircleIcon, PlayIcon, PauseIcon, TrashIcon, WandIcon, DragHandleIcon, ChevronDownIcon, ChevronRightIcon, PencilIcon } from './Icons';
import { AIAction } from '../types/types';

/**
 * @interface CommitmentFormProps
 * @description 承诺表单组件的属性接口。
 * @property {(commitment: string) => void} onCommit - 提交承诺的回调函数。
 * @property {() => void} onCancel - 取消承诺输入的回调函数。
 */
interface CommitmentFormProps { 
    onCommit: (commitment: string) => void; 
    onCancel: () => void 
}

/**
 * @component CommitmentForm
 * @description 用户在开始任务前声明专注意图的表单。
 * @param {CommitmentFormProps} props - 组件属性。
 * @returns {React.FC<CommitmentFormProps>} 承诺表单的JSX元素。
 */
const CommitmentForm: React.FC<CommitmentFormProps> = ({ onCommit, onCancel }) => {
    const [commitment, setCommitment] = useState<string>('');
    const minCommitmentLength = 10;
    const isCommitmentValid = commitment.trim().length >= minCommitmentLength;

    /**
     * 处理表单提交事件。
     * @param {React.FormEvent} e - 表单事件对象。
     */
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isCommitmentValid) {
            onCommit(commitment.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-3 ml-12 pl-2 animate-fade-in">
            <label htmlFor="commitment" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                本次专注会话的主要目标是什么？
            </label>
            <textarea
                id="commitment"
                rows={2}
                value={commitment}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setCommitment(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200"
                placeholder="例如：“完成线框图的初步设计...”"
                autoFocus
            />
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                声明你的意图以提高专注度。最少 {minCommitmentLength} 个字符。
            </p>
            <div className="mt-2 flex justify-end space-x-2">
                <button type="button" onClick={onCancel} className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-md font-medium text-slate-800 text-sm transition-colors dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200">
                    取消
                </button>
                <button type="submit" disabled={!isCommitmentValid} className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 rounded-md font-semibold text-white text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    提交并开始
                </button>
            </div>
        </form>
    );
};

/**
 * @function formatTime
 * @description 将秒数格式化为“分钟秒数”的字符串。
 * @param {number} seconds - 要格式化的秒数。
 * @returns {string} 格式化后的时间字符串。
 */
function formatTime(seconds: number): string {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}分 ${sec}秒`;
}

/**
 * @interface TodoItemProps
 * @description TodoItem组件的属性接口。
 * @property {Task} task - 要显示的任务对象。
 * @property {(id: string) => void} onToggleComplete - 切换任务完成状态的回调函数。
 * @property {(id: string) => void} onDelete - 删除任务的回调函数。
 * @property {(id: string) => void} onTimerToggle - 切换任务计时器的回调函数。
 * @property {(id: string, updates: { title?: string; estimatedTime?: number }) => void} onUpdateTask - 更新任务信息的回调函数。
 * @property {(task: Task, action: AIAction) => void} onAIAssistantRequest - 请求AI助理进行操作的回调函数。
 * @property {(e: React.DragEvent, taskId: string) => void} onDragStart - 拖拽开始事件的回调函数。
 * @property {(e: React.DragEvent, targetTaskId: string) => void} onDrop - 拖拽放置事件的回调函数。
 * @property {(e: React.DragEvent, taskId: string) => void} onDragOver - 拖拽悬停事件的回调函数。
 * @property {(e: React.DragEvent) => void} onDragEnd - 拖拽结束事件的回调函数。
 * @property {{ taskId: string; position: 'before' | 'after' | 'on' } | null} dropIndicator - 拖拽指示器状态。
 * @property {boolean} isDragging - 当前任务是否正在被拖拽。
 * @property {boolean} hasChildren - 任务是否有子任务。
 * @property {(id: string) => void} onToggleCollapse - 切换子任务折叠状态的回调函数。
 * @property {boolean} isPrepping - 任务是否处于准备状态（等待用户提交承诺）。
 * @property {(taskId: string, commitment: string) => void} onCommit - 提交任务承诺并开始的回调函数。
 * @property {() => void} onCancelPrep - 取消任务准备状态的回调函数。
 */
interface TodoItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onTimerToggle: (id: string) => void;
  onUpdateTask: (id: string, updates: { title?: string; estimatedTime?: number }) => void;
  onAIAssistantRequest: (task: Task, action: AIAction) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDrop: (e: React.DragEvent, targetTaskId: string) => void;
  onDragOver: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  dropIndicator: { taskId: string; position: 'before' | 'after' | 'on' } | null;
  isDragging: boolean;
  hasChildren: boolean;
  onToggleCollapse: (id: string) => void;
  isPrepping: boolean;
  onCommit: (taskId: string, commitment: string) => void;
  onCancelPrep: () => void;
}

/**
 * @component TodoItem
 * @description 单个待办事项组件，包含任务标题、状态、计时器、编辑和AI助理功能。
 * @param {TodoItemProps} props - 组件属性。
 * @returns {React.FC<TodoItemProps>} 待办事项的JSX元素。
 */
export const TodoItem: React.FC<TodoItemProps> = ({ 
    task, onToggleComplete, onDelete, onTimerToggle, onUpdateTask, onAIAssistantRequest,
    onDragStart, onDrop, onDragOver, onDragEnd, dropIndicator, isDragging,
    hasChildren, onToggleCollapse, isPrepping, onCommit, onCancelPrep,
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
    const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
    const [editingTitle, setEditingTitle] = useState<string>(task.title);
    const [isEditingTime, setIsEditingTime] = useState<boolean>(false);
    const [editingTime, setEditingTime] = useState<string>(task.estimatedTime > 0 ? task.estimatedTime.toString() : '');
    
    const titleInputRef = useRef<HTMLInputElement>(null);
    const timeInputRef = useRef<HTMLInputElement>(null);

    // 标题编辑时的副作用：聚焦输入框并选中内容
    useEffect(() => {
        if (isEditingTitle) {
            titleInputRef.current?.focus();
            titleInputRef.current?.select();
        }
    }, [isEditingTitle]);

    // 时间编辑时的副作用：聚焦输入框并选中内容
    useEffect(() => {
        if (isEditingTime) {
            timeInputRef.current?.focus();
            timeInputRef.current?.select();
        }
    }, [isEditingTime]);

    /**
     * 保存任务标题的更改。
     */
    const handleTitleSave = () => {
        if (editingTitle.trim() && editingTitle.trim() !== task.title) {
            onUpdateTask(task.id, { title: editingTitle.trim() });
        } else {
            setEditingTitle(task.title); // 如果无效或未更改，则恢复原始标题
        }
        setIsEditingTitle(false);
    };

    /**
     * 处理任务标题输入框的键盘事件。
     * @param {React.KeyboardEvent<HTMLInputElement>} e - 键盘事件对象。
     */
    const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleTitleSave();
        } else if (e.key === 'Escape') {
            setEditingTitle(task.title);
            setIsEditingTitle(false);
        }
    };

    /**
     * 保存预计时间的更改。
     */
    const handleTimeSave = () => {
        const newTime = parseInt(editingTime, 10);
        const finalTime = isNaN(newTime) || newTime < 0 ? 0 : newTime;
        if (finalTime !== task.estimatedTime) {
            onUpdateTask(task.id, { estimatedTime: finalTime });
        } else {
            setEditingTime(task.estimatedTime > 0 ? task.estimatedTime.toString() : ''); // 恢复原始时间
        }
        setIsEditingTime(false);
    };
    
    /**
     * 处理预计时间输入框的键盘事件。
     * @param {React.KeyboardEvent<HTMLInputElement>} e - 键盘事件对象。
     */
    const handleTimeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleTimeSave();
        } else if (e.key === 'Escape') {
            setEditingTime(task.estimatedTime > 0 ? task.estimatedTime.toString() : '');
            setIsEditingTime(false);
        }
    };

    /**
     * 计算任务进度百分比。
     * @type {number}
     */
    const progress = useMemo<number>(() => {
        if (task.status === TaskStatus.Completed) return 100;
        if (task.estimatedTime <= 0) return 0;
        const estimatedSeconds = task.estimatedTime * 60;
        return Math.min(Math.round((task.actualTime / estimatedSeconds) * 100), 100);
    }, [task.actualTime, task.estimatedTime, task.status]);

    /**
     * 根据任务的实际耗时和预计时间确定进度条的颜色。
     * @type {string}
     */
    const timeStatusColor = useMemo<string>(() => {
        if (task.status === TaskStatus.Completed) return 'bg-green-500';
        if (task.estimatedTime <= 0) return 'bg-indigo-500';
        const estimatedSeconds = task.estimatedTime * 60;
        if (task.actualTime > estimatedSeconds) return 'bg-red-500';
        if (task.actualTime > estimatedSeconds * 0.75) return 'bg-yellow-500';
        return 'bg-indigo-500';
    }, [task.actualTime, task.estimatedTime, task.status]);

    const showDropIndicatorBefore = dropIndicator?.taskId === task.id && dropIndicator?.position === 'before';
    const showDropIndicatorAfter = dropIndicator?.taskId === task.id && dropIndicator?.position === 'after';
    const showDropIndicatorOn = dropIndicator?.taskId === task.id && dropIndicator?.position === 'on';

    return (
        <li
            className={`group/item relative transition-opacity ${isDragging ? 'opacity-50' : ''}`}
            draggable="true"
            onDragStart={(e: React.DragEvent) => onDragStart(e, task.id)}
            onDrop={(e: React.DragEvent) => onDrop(e, task.id)}
            onDragOver={(e: React.DragEvent) => onDragOver(e, task.id)}
            onDragEnd={onDragEnd}
        >
            <div className={`absolute -top-1 left-0 w-full h-1.5 bg-indigo-500 rounded-full transition-transform scale-x-0 ${showDropIndicatorBefore ? 'scale-x-100' : ''}`}></div>
            <div className={`absolute -bottom-1 left-0 w-full h-1.5 bg-indigo-500 rounded-full transition-transform scale-x-0 ${showDropIndicatorAfter ? 'scale-x-100' : ''}`}></div>
            
            <div className={`bg-white rounded-lg transition-all shadow-sm border ${isPrepping ? 'border-indigo-400 ring-2 ring-indigo-300 dark:ring-indigo-500' : 'border-slate-200 dark:border-transparent'} hover:shadow-md ${showDropIndicatorOn ? 'ring-2 ring-indigo-500' : 'hover:border-indigo-300 dark:hover:border-slate-700'} dark:bg-slate-800 dark:border-slate-700`}>
                <div className="p-4">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-grow min-w-0">
                            <div className="flex-shrink-0 mt-0.5 flex items-center">
                                <span className="cursor-grab text-slate-300 group-hover/item:text-slate-500 transition-colors dark:text-slate-600 dark:group-hover/item:text-slate-400" aria-label="拖动以重新排序">
                                    <DragHandleIcon className="w-4 h-4" />
                                </span>
                                {hasChildren && (
                                    <button onClick={() => onToggleCollapse(task.id)} className="ml-1 text-slate-400 hover:text-slate-800 transition-colors dark:hover:text-slate-200" aria-label={task.isCollapsed ? '展开子任务' : '折叠子任务'}>
                                        {task.isCollapsed ? <ChevronRightIcon /> : <ChevronDownIcon />}
                                    </button>
                                )}
                                <button onClick={() => onToggleComplete(task.id)} className={`ml-2 text-slate-400 hover:text-slate-800 transition-colors dark:hover:text-slate-200 ${hasChildren ? '' : 'ml-2'}`} aria-label={task.status === TaskStatus.Completed ? '标记为待处理' : '标记为已完成'}>
                                    {task.status === TaskStatus.Completed ? <CheckCircleIcon className="text-green-500" /> : <CircleIcon />}
                                </button>
                            </div>
                           <div className="pt-0.5 flex-grow group/title" onClick={() => !isEditingTitle && setIsEditingTitle(true)}>
                                {isEditingTitle ? (
                                    <input
                                        ref={titleInputRef}
                                        type="text"
                                        value={editingTitle}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingTitle(e.target.value)}
                                        onBlur={handleTitleSave}
                                        onKeyDown={handleTitleKeyDown}
                                        className="w-full bg-slate-100 rounded p-1 -m-1 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-slate-700 dark:text-slate-200"
                                    />
                                ) : (
                                    <span className={`break-words cursor-pointer ${task.status === TaskStatus.Completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                                        {task.title}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-1">
                            <button onClick={() => onTimerToggle(task.id)} disabled={task.status === TaskStatus.Completed} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200" aria-label={task.status === TaskStatus.InProgress ? '暂停计时器' : '启动计时器'}>
                                {task.status === TaskStatus.InProgress ? <PauseIcon /> : <PlayIcon />}
                            </button>
                             <div className="relative" onBlur={(e: React.FocusEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { setIsMenuOpen(false); } }}>
                                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200" aria-label="AI助理操作" aria-haspopup="true" aria-expanded={isMenuOpen}>
                                    <WandIcon />
                                </button>
                                {isMenuOpen && (
                                    <div className="absolute right-0 mt-2 w-32 bg-white border border-slate-200 rounded-md shadow-lg z-10 animate-fade-in-fast dark:bg-slate-700 dark:border-slate-600">
                                        <button onClick={() => { onAIAssistantRequest(task, AIAction.Split); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-t-md dark:text-slate-300 dark:hover:bg-slate-600">拆分任务</button>
                                        <button onClick={() => { onAIAssistantRequest(task, AIAction.Edit); setIsMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-b-md dark:text-slate-300 dark:hover:bg-slate-600">编辑标题</button>
                                    </div>
                                )}
                            </div>
                            <button onClick={() => onDelete(task.id)} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-red-500 transition-colors dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-red-500" aria-label="删除任务">
                                <TrashIcon />
                            </button>
                        </div>
                    </div>

                    {isPrepping && (
                        <CommitmentForm 
                            onCommit={(commitment: string) => onCommit(task.id, commitment)}
                            onCancel={onCancelPrep}
                        />
                    )}

                    {task.status === TaskStatus.InProgress && task.commitment && !isPrepping && (
                        <div className="mt-3 ml-12 pl-2">
                            <blockquote className="border-l-2 border-indigo-200 pl-3 dark:border-indigo-500">
                                 <p className="text-sm text-slate-600 italic dark:text-slate-400">"{task.commitment}"</p>
                            </blockquote>
                        </div>
                    )}
                    <div className="mt-3 flex justify-between items-center text-sm text-slate-500 dark:text-slate-400">
                         <div className="group/time" onClick={() => !isEditingTime && setIsEditingTime(true)}>
                            预计:{' '}
                            {isEditingTime ? (
                                <input
                                    ref={timeInputRef}
                                    type="number"
                                    value={editingTime}
                                    min="0"
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingTime(e.target.value)}
                                    onBlur={handleTimeSave}
                                    onKeyDown={handleTimeKeyDown}
                                    className="w-16 bg-slate-100 rounded p-0.5 -m-0.5 text-center focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-slate-700 dark:text-slate-200"
                                />
                            ) : (
                                <span className="font-medium text-slate-700 cursor-pointer dark:text-slate-300">
                                    {task.estimatedTime > 0 ? `${task.estimatedTime} 分` : '不适用'}
                                </span>
                            )}
                        </div>
                        <div>
                            已耗时: <span className="font-medium text-slate-700 dark:text-slate-300">{formatTime(task.actualTime)}</span>
                        </div>
                    </div>
                </div>
                {task.estimatedTime > 0 && (
                     <div className="bg-slate-100 h-1.5 w-full rounded-b-lg overflow-hidden dark:bg-slate-700">
                        <div className={`h-1.5 ${timeStatusColor} transition-all duration-500`} style={{ width: `${progress}%` }}></div>
                    </div>
                )}
            </div>
        </li>
    );
};