import { useState, useEffect, useCallback } from 'react';
import type { Task, SupervisorAction, TaskList } from '../types/types';
import { TaskStatus } from '../types/types';

/**
 * @function getDescendantIds
 * @description 递归获取一个任务及其所有子孙任务的ID。
 * @param {Task[]} tasks - 所有任务的数组。
 * @param {string} parentId - 要查找其子孙的父任务ID。
 * @returns {string[]} 所有子孙任务的ID数组。
 */
const getDescendantIds = (tasks: Task[], parentId: string): string[] => {
    const descendants: string[] = [];
    const children = tasks.filter((t: Task) => t.parentId === parentId);
    for (const child of children) {
        descendants.push(child.id);
        descendants.push(...getDescendantIds(tasks, child.id));
    }
    return descendants;
};

const DEFAULT_LIST_ID: string = 'default-list';

/**
 * @function useTasks
 * @description 管理任务列表和任务状态的自定义Hook。
 *              包括任务的增删改查、排序、状态切换、子任务管理以及与监督器操作的集成。
 * @returns {{
 *   tasks: Task[],
 *   taskLists: TaskList[],
 *   addTask: (title: string, estimatedTime: number, listId: string) => void,
 *   deleteTask: (id: string) => void,
 *   updateTask: (id: string, updates: Partial<Pick<Task, 'title' | 'estimatedTime' | 'commitment' | 'status' | 'lastStarted'>>) => void,
 *   toggleComplete: (id: string) => void,
 *   toggleCollapse: (taskId: string) => void,
 *   incrementTaskTime: (taskId: string) => void,
 *   reorderTasks: (draggedTaskId: string, targetTaskId: string, position: 'before' | 'after' | 'on') => void,
 *   executeSupervisorAction: (action: SupervisorAction) => void,
 *   clearTasks: () => void,
 *   addTaskList: (title: string) => string,
 *   updateTaskList: (listId: string, updates: Partial<TaskList>) => void,
 *   deleteTaskList: (listId: string) => void,
 *   reorderTaskLists: (draggedListId: string, targetListId: string, position: 'before' | 'after') => void,
 * }} 包含任务状态和相关操作的SatefulObject。
 */
export const useTasks = () => {
    const [taskLists, setTaskLists] = useState<TaskList[]>(() => {
        const savedLists = localStorage.getItem('taskLists');
        try {
            const parsed = savedLists ? JSON.parse(savedLists) : [];
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        } catch (error) {
            console.error("解析本地存储的 taskLists 失败:", error);
        }
        return [{ id: DEFAULT_LIST_ID, title: '我的任务', createdAt: Date.now() }];
    });

    const [tasks, setTasks] = useState<Task[]>(() => {
        const savedTasks = localStorage.getItem('tasks');
        try {
            const parsed = savedTasks ? JSON.parse(savedTasks) : [];
            if (Array.isArray(parsed)) {
                 // 迁移：为没有 listId 的旧任务设置默认 listId，并确保 isCollapsed 存在
                return parsed.map((t: Task) => ({ 
                    ...t, 
                    listId: t.listId || DEFAULT_LIST_ID, 
                    isCollapsed: typeof t.isCollapsed === 'boolean' ? t.isCollapsed : false 
                }));
            }
            return [];
        } catch (error) {
            console.error("解析本地存储的 tasks 失败:", error);
            return [];
        }
    });

    // 将任务列表保存到 localStorage
    useEffect(() => {
        localStorage.setItem('taskLists', JSON.stringify(taskLists));
    }, [taskLists]);

    // 将任务保存到 localStorage
    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    /**
     * 添加一个新的任务列表。
     * @param {string} title - 新任务列表的标题。
     * @returns {string} 新任务列表的ID。
     */
    const addTaskList = useCallback((title: string): string => {
        const newList: TaskList = {
            id: crypto.randomUUID(),
            title,
            createdAt: Date.now(),
        };
        setTaskLists(prev => [...prev, newList]);
        return newList.id;
    }, []);

    /**
     * 更新指定任务列表的属性。
     * @param {string} listId - 要更新的任务列表ID。
     * @param {Partial<TaskList>} updates - 要更新的部分属性。
     */
    const updateTaskList = useCallback((listId: string, updates: Partial<TaskList>) => {
        setTaskLists(prev => prev.map(list => list.id === listId ? { ...list, ...updates } : list));
    }, []);

    /**
     * 删除指定的任务列表及其所有相关任务。
     * @param {string} listId - 要删除的任务列表ID。
     */
    const deleteTaskList = useCallback((listId: string) => {
        setTaskLists(prev => prev.filter(list => list.id !== listId));
        setTasks(prev => prev.filter(task => task.listId !== listId));
    }, []);

    /**
     * 重新排序任务列表。
     * @param {string} draggedListId - 被拖拽的任务列表ID。
     * @param {string} targetListId - 目标任务列表ID。
     * @param {'before' | 'after'} position - 放置位置（在目标之前或之后）。
     */
    const reorderTaskLists = useCallback((draggedListId: string, targetListId: string, position: 'before' | 'after') => {
        setTaskLists(currentLists => {
            const draggedItem = currentLists.find(l => l.id === draggedListId);
            if (!draggedItem || draggedListId === targetListId) return currentLists;

            const itemsWithoutDragged = currentLists.filter(l => l.id !== draggedListId);
            const targetIndex = itemsWithoutDragged.findIndex(l => l.id === targetListId);
            if (targetIndex === -1) return currentLists;

            const newItems = [...itemsWithoutDragged]; // 创建新数组以避免直接修改
            if (position === 'before') {
                newItems.splice(targetIndex, 0, draggedItem);
            } else { // 'after'
                newItems.splice(targetIndex + 1, 0, draggedItem);
            }
            
            return newItems;
        });
    }, []);

    /**
     * 添加一个新任务。
     * @param {string} title - 任务标题。
     * @param {number} estimatedTime - 预计完成时间（分钟）。
     * @param {string} listId - 任务所属的任务列表ID。
     */
    const addTask = useCallback((title: string, estimatedTime: number, listId: string) => {
        if (!listId) {
            console.warn("尝试添加任务但未指定listId");
            return;
        }
        // 计算新任务的 order，确保它是顶层任务中最大的
        const tasksInList = tasks.filter((task: Task) => task.listId === listId);
        const maxOrder = tasksInList.reduce((max: number, task: Task) => task.parentId === null && task.order > max ? task.order : max, -1);
        
        const newTask: Task = {
            id: crypto.randomUUID(),
            listId,
            title,
            status: TaskStatus.Pending,
            estimatedTime,
            actualTime: 0,
            createdAt: Date.now(),
            parentId: null,
            order: maxOrder + 1,
            isCollapsed: false,
        };
        setTasks(prevTasks => [...prevTasks, newTask]);
    }, [tasks]); // 依赖 tasks 以正确计算 maxOrder

    /**
     * 删除指定的任务及其所有子任务。
     * @param {string} id - 要删除的任务ID。
     */
    const deleteTask = useCallback((id: string) => {
        setTasks(prevTasks => {
            const descendantIds = getDescendantIds(prevTasks, id);
            const idsToDelete = new Set<string>([id, ...descendantIds]);
            return prevTasks.filter((task: Task) => !idsToDelete.has(task.id));
        });
    }, []);

    /**
     * 更新指定任务的部分属性。
     * @param {string} id - 要更新的任务ID。
     * @param {Partial<Pick<Task, 'title' | 'estimatedTime' | 'commitment' | 'status' | 'lastStarted'>>} updates - 要更新的部分属性。
     */
    const updateTask = useCallback((id: string, updates: Partial<Pick<Task, 'title' | 'estimatedTime' | 'commitment' | 'status' | 'lastStarted'>>) => {
        setTasks(prevTasks =>
            prevTasks.map((task: Task) =>
                task.id === id ? { ...task, ...updates } : task
            )
        );
    }, []);

    /**
     * 切换指定任务的完成状态，并递归切换其所有子任务的状态。
     * @param {string} id - 要切换状态的任务ID。
     */
    const toggleComplete = useCallback((id: string) => {
        setTasks(prevTasks => {
            const task = prevTasks.find((t: Task) => t.id === id);
            if (!task) return prevTasks;

            const isCompleted = task.status !== TaskStatus.Completed;
            const descendantIds = getDescendantIds(prevTasks, id);
            const idsToToggle = new Set<string>([id, ...descendantIds]);

            return prevTasks.map((t: Task) => {
                if (idsToToggle.has(t.id)) {
                    return { ...t, status: isCompleted ? TaskStatus.Completed : TaskStatus.Pending };
                }
                return t;
            });
        });
    }, []);

    /**
     * 切换指定任务的子任务的折叠状态。
     * @param {string} taskId - 要切换折叠状态的任务ID。
     */
    const toggleCollapse = useCallback((taskId: string) => {
        setTasks(prevTasks => prevTasks.map((t: Task) => t.id === taskId ? { ...t, isCollapsed: !t.isCollapsed } : t));
    }, []);

    /**
     * 增加指定任务的实际耗时。
     * @param {string} taskId - 要增加时间的任务ID。
     */
    const incrementTaskTime = useCallback((taskId: string) => {
        setTasks(prevTasks =>
            prevTasks.map((task: Task) =>
                task.id === taskId
                    ? { ...task, actualTime: task.actualTime + 1 }
                    : task
            )
        );
    }, []);

    /**
     * 拆分一个任务为多个子任务。
     * @param {string} originalTaskId - 原始任务的ID。
     * @param {string[]} newSubtaskTitles - 新子任务的标题数组。
     */
    const splitTask = useCallback((originalTaskId: string, newSubtaskTitles: string[]) => {
        setTasks(prevTasks => {
            const originalTask = prevTasks.find((t: Task) => t.id === originalTaskId);
            if (!originalTask) return prevTasks;

            const estimatedTimePerTask = originalTask.estimatedTime > 0 && newSubtaskTitles.length > 0
                ? Math.max(1, Math.round(originalTask.estimatedTime / newSubtaskTitles.length))
                : 0;

            const childrenCount = prevTasks.filter((t: Task) => t.parentId === originalTaskId).length;

            const newTasks: Task[] = newSubtaskTitles.map((title: string, index: number) => ({
                id: crypto.randomUUID(),
                listId: originalTask.listId,
                title: title,
                status: TaskStatus.Pending,
                estimatedTime: estimatedTimePerTask,
                actualTime: 0,
                createdAt: Date.now(),
                parentId: originalTask.id,
                order: childrenCount + index,
                isCollapsed: false,
            }));

            // 确保父任务的 isCollapsed 状态被更新，以便新子任务可见
            const updatedTasks = prevTasks.map((t: Task) =>
                t.id === originalTaskId ? { ...t, isCollapsed: false } : t
            );

            return [...updatedTasks, ...newTasks];
        });
    }, []);
    
    /**
     * 为一个父任务添加一个新的子任务。
     * @param {string} parentId - 父任务的ID。
     * @param {string} title - 新子任务的标题。
     */
    const addSubtask = useCallback((parentId: string, title: string) => {
        setTasks(prevTasks => {
            const parentTask = prevTasks.find((t: Task) => t.id === parentId);
            if (!parentTask) return prevTasks;

            const childrenCount = prevTasks.filter((t: Task) => t.parentId === parentId).length;
            const newSubtask: Task = {
                id: crypto.randomUUID(),
                listId: parentTask.listId,
                title: title,
                status: TaskStatus.Pending,
                estimatedTime: 0,
                actualTime: 0,
                createdAt: Date.now(),
                parentId: parentId,
                order: childrenCount,
                isCollapsed: false,
            };
            return [...prevTasks, newSubtask];
        });
    }, []);

    /**
     * 重新排序任务（包括子任务的嵌套）。
     * @param {string} draggedTaskId - 被拖拽的任务ID。
     * @param {string} targetTaskId - 目标任务ID。
     * @param {'before' | 'after' | 'on'} position - 放置位置。
     */
    const reorderTasks = useCallback((draggedTaskId: string, targetTaskId: string, position: 'before' | 'after' | 'on') => {
        setTasks(prevTasks => {
            const draggedTask = prevTasks.find((t: Task) => t.id === draggedTaskId);
            const targetTask = prevTasks.find((t: Task) => t.id === targetTaskId);
            if (!draggedTask || !targetTask || draggedTaskId === targetTaskId) return prevTasks;

            // 防止任务拖放到其自身的子任务中
            const descendantIds = getDescendantIds(prevTasks, draggedTaskId);
            if (descendantIds.includes(targetTaskId)) {
                console.warn("无法将任务拖放到其子任务中。");
                return prevTasks;
            }

            const newTasks = prevTasks.filter((t: Task) => t.id !== draggedTaskId);

            if (position === 'on') {
                // 作为子任务放置
                draggedTask.parentId = targetTask.id;
                const siblings = newTasks.filter((t: Task) => t.parentId === targetTask.id);
                draggedTask.order = siblings.length; // 放在最后
            } else {
                // 作为同级任务放置
                draggedTask.parentId = targetTask.parentId;
                const siblings = newTasks.filter((t: Task) => t.parentId === targetTask.parentId).sort((a, b) => a.order - b.order);
                const targetIndex = siblings.findIndex((t: Task) => t.id === targetTask.id);
                
                if (targetIndex === -1) { // 目标任务不在同级任务中，通常不应该发生
                    console.warn("目标任务不在同级任务中，无法放置。");
                    return prevTasks;
                }

                if (position === 'before') {
                    siblings.splice(targetIndex, 0, draggedTask);
                } else { // after
                    siblings.splice(targetIndex + 1, 0, draggedTask);
                }
                // 重新分配 order 值
                siblings.forEach((task: Task, index: number) => {
                    const originalTask = newTasks.find((t: Task) => t.id === task.id);
                    if (originalTask) {
                        originalTask.order = index;
                    }
                });
            }
            
            // 返回更新后的任务列表，确保所有任务的顺序和父子关系正确
            return [...newTasks, draggedTask].sort((a,b) => (a.parentId || '').localeCompare(b.parentId || '') || a.order - b.order);
        });
    }, []);

    /**
     * 执行AI监督器建议的操作。
     * @param {SupervisorAction} action - 要执行的监督器操作。
     */
    const executeSupervisorAction = useCallback((action: SupervisorAction) => {
        const { name, args } = action.toolCall;
        switch(name) {
            case 'propose_split_task':
                // 确保 args.taskId 和 args.newSubtaskTitles 是正确的类型
                if (typeof args.taskId === 'string' && Array.isArray(args.newSubtaskTitles) && args.newSubtaskTitles.every(item => typeof item === 'string')) {
                    splitTask(args.taskId, args.newSubtaskTitles as string[]);
                } else {
                    console.error("propose_split_task 参数类型不匹配:", args);
                }
                break;
            case 'propose_edit_task_title':
                // 确保 args.taskId 和 args.newTitle 是正确的类型
                if (typeof args.taskId === 'string' && typeof args.newTitle === 'string') {
                    updateTask(args.taskId, { title: args.newTitle });
                } else {
                    console.error("propose_edit_task_title 参数类型不匹配:", args);
                }
                break;
            case 'propose_add_subtask':
                // 确保 args.parentId 和 args.newSubtaskTitle 是正确的类型
                if (typeof args.parentId === 'string' && typeof args.newSubtaskTitle === 'string') {
                    addSubtask(args.parentId, args.newSubtaskTitle);
                } else {
                    console.error("propose_add_subtask 参数类型不匹配:", args);
                }
                break;
            default:
                console.error("未知的监督器操作:", name);
        }
    }, [splitTask, updateTask, addSubtask]);

    /**
     * 清空所有任务并重置为默认任务列表。
     */
    const clearTasks = useCallback(() => {
        setTasks([]);
        setTaskLists([{ id: DEFAULT_LIST_ID, title: '我的任务', createdAt: Date.now() }]);
    }, []);

    return {
        tasks,
        taskLists,
        addTask,
        deleteTask,
        updateTask,
        toggleComplete,
        toggleCollapse,
        incrementTaskTime,
        reorderTasks,
        executeSupervisorAction,
        clearTasks,
        addTaskList,
        updateTaskList,
        deleteTaskList,
        reorderTaskLists,
    };
};