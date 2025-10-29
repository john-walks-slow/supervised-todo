import React, { useState, useRef, useEffect } from 'react';
import { TargetIcon, ChevronsLeftIcon, SettingsIcon, ChevronsRightIcon, ListIcon, PlusSquareIcon, TrashIcon, PencilIcon } from './Icons';
import type { TaskList } from '../types/types';
import { ConfirmationModal } from './ConfirmationModal';

/**
 * @interface SidebarProps
 * @description 侧边栏组件的属性接口。
 * @property {boolean} isCollapsed - 侧边栏是否处于折叠状态。
 * @property {() => void} onToggleCollapse - 切换侧边栏折叠状态的回调函数。
 * @property {() => void} onOpenSettings - 打开设置模态框的回调函数。
 * @property {boolean} isMobileOpen - 侧边栏在移动设备上是否打开。
 * @property {TaskList[]} taskLists - 所有任务列表的数组。
 * @property {string | null} activeListId - 当前活动任务列表的ID。
 * @property {(id: string) => void} onSelectList - 选择任务列表的回调函数。
 * @property {(title: string) => void} onAddList - 添加新任务列表的回调函数。
 * @property {(id: string, updates: Partial<TaskList>) => void} onUpdateList - 更新任务列表信息的回调函数。
 * @property {(id: string) => void} onDeleteList - 删除任务列表的回调函数。
 * @property {(draggedListId: string, targetListId: string, position: 'before' | 'after') => void} onReorderLists - 重新排序任务列表的回调函数。
 */
interface SidebarProps {
    isCollapsed: boolean;
    onToggleCollapse: () => void;
    onOpenSettings: () => void;
    isMobileOpen: boolean;
    taskLists: TaskList[];
    activeListId: string | null;
    onSelectList: (id: string) => void;
    onAddList: (title: string) => void;
    onUpdateList: (id: string, updates: Partial<TaskList>) => void;
    onDeleteList: (id: string) => void;
    onReorderLists: (draggedListId: string, targetListId: string, position: 'before' | 'after') => void;
}

/**
 * @interface NavItemProps
 * @description NavItem组件的属性接口。
 * @property {boolean} isCollapsed - 侧边栏是否折叠。
 * @property {React.ReactNode} icon - 图标元素。
 * @property {string} label - 导航项标签。
 * @property {() => void} [onClick] - 点击事件处理函数。
 */
interface NavItemProps { isCollapsed: boolean, icon: React.ReactNode, label: string, onClick?: () => void }

/**
 * @component NavItem
 * @description 侧边栏导航项组件。
 * @param {NavItemProps} props - 组件属性。
 * @returns {JSX.Element} 导航项的JSX元素。
 */
const NavItem: React.FC<NavItemProps> = 
    ({ isCollapsed, icon, label, onClick }) => (
    <button
        onClick={onClick}
        title={isCollapsed ? label : undefined}
        className={`w-full flex items-center gap-4 px-4 h-11 rounded-lg text-sm font-medium transition-colors text-slate-500 hover:bg-slate-200/60 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200 ${isCollapsed ? 'justify-center' : ''}`}
    >
        <span className="flex-shrink-0 w-6 h-6">{icon}</span>
        <span className={`whitespace-nowrap transition-opacity duration-200 overflow-hidden ${isCollapsed ? 'w-0 opacity-0' : 'flex-1 text-left opacity-100'}`}>{label}</span>
    </button>
);

/**
 * @interface TaskListItemProps
 * @description TaskListItem组件的属性接口。
 * @property {TaskList} list - 任务列表对象。
 * @property {boolean} isCollapsed - 侧边栏是否折叠。
 * @property {boolean} isActive - 当前列表是否为活动列表。
 * @property {() => void} onSelect - 选择列表的回调函数。
 * @property {(newTitle: string) => void} onUpdateTitle - 更新列表标题的回调函数。
 * @property {(listId: string, listTitle: string) => void} onDeleteRequest - 请求删除列表（用于触发确认模态框）的回调函数。
 * @property {(e: React.DragEvent, listId: string) => void} onDragStart - 拖拽开始事件的回调函数。
 * @property {(e: React.DragEvent, targetListId: string) => void} onDrop - 拖拽放置事件的回调函数。
 * @property {(e: React.DragEvent, listId: string) => void} onDragOver - 拖拽悬停事件的回调函数。
 * @property {(e: React.DragEvent) => void} onDragEnd - 拖拽结束事件的回调函数。
 * @property {{ listId: string; position: 'before' | 'after' } | null} dropIndicator - 拖拽指示器状态。
 * @property {boolean} isDragging - 当前列表是否正在被拖拽。
 */
interface TaskListItemProps {
    list: TaskList;
    isCollapsed: boolean;
    isActive: boolean;
    onSelect: () => void;
    onUpdateTitle: (newTitle: string) => void;
    onDeleteRequest: (listId: string, listTitle: string) => void;
    onDragStart: (e: React.DragEvent, listId: string) => void;
    onDrop: (e: React.DragEvent, targetListId: string) => void;
    onDragOver: (e: React.DragEvent, listId: string) => void;
    onDragEnd: (e: React.DragEvent) => void;
    dropIndicator: { listId: string; position: 'before' | 'after' } | null;
    isDragging: boolean;
}

/**
 * @component TaskListItem
 * @description 侧边栏中的任务列表项组件。支持编辑、删除、选择和拖放。
 * @param {TaskListItemProps} props - 组件属性。
 * @returns {JSX.Element} 任务列表项的JSX元素。
 */
const TaskListItem: React.FC<TaskListItemProps> = ({ list, isCollapsed, isActive, onSelect, onUpdateTitle, onDeleteRequest, onDragStart, onDrop, onDragOver, onDragEnd, dropIndicator, isDragging }) => {
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [title, setTitle] = useState<string>(list.title);
    const inputRef = useRef<HTMLInputElement>(null);

    const showDropIndicatorBefore = dropIndicator?.listId === list.id && dropIndicator.position === 'before';
    const showDropIndicatorAfter = dropIndicator?.listId === list.id && dropIndicator.position === 'after';

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);
    
    useEffect(() => {
        if (!isEditing) {
            setTitle(list.title);
        }
    }, [list.title, isEditing]);

    /**
     * 保存列表标题的更改。
     */
    const handleSave = () => {
        if (title.trim() && title.trim() !== list.title) {
            onUpdateTitle(title.trim());
        } else {
            setTitle(list.title);
        }
        setIsEditing(false);
    };

    /**
     * 处理键盘事件，例如Enter保存或Escape取消编辑。
     * @param {React.KeyboardEvent} e - 键盘事件对象。
     */
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSave();
        if (e.key === 'Escape') {
            setTitle(list.title);
            setIsEditing(false);
        }
    };
    
    /**
     * 处理删除列表的点击事件。
     * @param {React.MouseEvent} e - 鼠标事件对象。
     */
    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDeleteRequest(list.id, list.title); // Request deletion with list ID and title
    };
    
    /**
     * 处理编辑列表标题的点击事件。
     * @param {React.MouseEvent} e - 鼠标事件对象。
     */
    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditing(true);
    };

    return (
        <li 
            className="relative"
            onDrop={(e: React.DragEvent) => onDrop(e, list.id)}
            onDragOver={(e: React.DragEvent) => onDragOver(e, list.id)}
        >
            <div className={`absolute -top-1 left-2 right-2 h-1 bg-indigo-500 rounded-full transition-transform origin-center scale-x-0 ${showDropIndicatorBefore ? 'scale-x-100' : ''}`} aria-hidden="true" />
            <div 
                onClick={() => !isEditing && onSelect()}
                draggable={!isEditing}
                onDragStart={(e: React.DragEvent) => !isEditing && onDragStart(e, list.id)}
                onDragEnd={onDragEnd}
                title={isCollapsed ? list.title : undefined}
                className={`group/list w-full flex items-center gap-4 px-4 h-11 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isDragging 
                    ? 'opacity-30 scale-95' // 拖动时增加视觉反馈
                    : ''
                } ${
                    isActive 
                    ? 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100' 
                    : `text-slate-500 hover:bg-slate-200/60 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200`
                } ${isCollapsed ? 'justify-center' : ''} ${!isEditing ? 'cursor-grab active:cursor-grabbing' : ''}`}
                aria-current={isActive ? 'page' : undefined}
            >
                <span className="flex-shrink-0 w-6 h-6 text-slate-400 dark:text-slate-500"><ListIcon className="w-full h-full" /></span>
                {!isEditing && (
                    <span className={`whitespace-nowrap transition-opacity duration-200 overflow-hidden truncate ${isCollapsed ? 'w-0 opacity-0' : 'flex-1 text-left opacity-100'}`}>
                        {list.title}
                    </span>
                )}
                {isEditing && !isCollapsed && (
                     <input
                        ref={inputRef}
                        type="text"
                        value={title}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                        onBlur={handleSave}
                        onKeyDown={handleKeyDown}
                        className="flex-1 w-full bg-transparent focus:outline-none ring-1 ring-indigo-400 rounded -m-1 p-1 dark:text-slate-100"
                    />
                )}
                {!isCollapsed && (
                     <div className="flex items-center opacity-0 group-hover/list:opacity-100 transition-opacity">
                        <button onClick={handleEdit} className="p-1 rounded hover:bg-slate-300 dark:hover:bg-slate-600" aria-label="编辑列表标题"><PencilIcon className="w-4 h-4" /></button>
                        <button onClick={handleDelete} className="p-1 rounded hover:bg-slate-300 dark:hover:bg-slate-600" aria-label="删除列表"><TrashIcon className="w-4 h-4" /></button>
                    </div>
                )}
            </div>
            <div className={`absolute -bottom-1 left-2 right-2 h-1 bg-indigo-500 rounded-full transition-transform origin-center scale-x-0 ${showDropIndicatorAfter ? 'scale-x-100' : ''}`} aria-hidden="true" />
        </li>
    );
}

/**
 * @interface SectionTitleProps
 * @description SectionTitle组件的属性接口。
 * @property {boolean} isCollapsed - 侧边栏是否折叠。
 * @property {React.ReactNode} children - 子元素。
 * @property {string} [className] - 额外的CSS类名。
 */
interface SectionTitleProps { isCollapsed: boolean; children: React.ReactNode, className?: string }

/**
 * @component SectionTitle
 * @description 侧边栏的标题组件。
 * @param {SectionTitleProps} props - 组件属性。
 * @returns {JSX.Element} 侧边栏标题的JSX元素。
 */
const SectionTitle: React.FC<SectionTitleProps> = ({ isCollapsed, children, className }) => (
    <h2 className={`px-4 pt-4 pb-1 text-xs font-semibold text-slate-400 dark:text-slate-500 tracking-wider transition-opacity duration-200 ${isCollapsed ? 'hidden' : 'block'} ${className || ''}`}>
        {children}
    </h2>
);

/**
 * @interface DragAndDropListProps
 * @description 拖放列表操作相关的属性。
 * @property {(e: React.DragEvent, listId: string) => void} handleDragStart - 拖拽开始的回调函数。
 * @property {(e: React.DragEvent, targetListId: string) => void} handleDrop - 拖拽放置的回调函数。
 * @property {(e: React.DragEvent, listId: string) => void} onDragOver - 拖拽悬停的回调函数。
 * @property {() => void} handleDragEnd - 拖拽结束的回调函数。
 * @property {{ listId: string; position: 'before' | 'after' } | null} dropIndicator - 拖拽指示器状态。
 * @property {string | null} draggedListId - 当前被拖拽的任务列表ID。
 */
interface DragAndDropListProps {
    handleDragStart: (e: React.DragEvent, listId: string) => void;
    handleDrop: (e: React.DragEvent, targetListId: string) => void;
    onDragOver: (e: React.DragEvent, listId: string) => void;
    handleDragEnd: () => void;
    dropIndicator: { listId: string; position: 'before' | 'after' } | null;
    draggedListId: string | null;
}

/**
 * @interface SidebarContentProps
 * @description 侧边栏内容组件的属性接口。
 * @extends Omit<SidebarProps, 'isMobileOpen' | 'onToggleCollapse' | 'onReorderLists' | 'onAddList' | 'onDeleteList'> - 继承部分SidebarProps。
 * @extends DragAndDropListProps - 继承拖放列表属性。
 * @property {() => void} handleAddList - 添加新列表的回调函数。
 * @property {(listId: string, listTitle: string) => void} onDeleteRequest - 请求删除列表的回调函数。
 */
interface SidebarContentProps extends Omit<SidebarProps, 'isMobileOpen' | 'onToggleCollapse' | 'onReorderLists' | 'onAddList' | 'onDeleteList'>, DragAndDropListProps {
    handleAddList: () => void; 
    onDeleteRequest: (listId: string, listTitle: string) => void;
}

/**
 * @component SidebarContent
 * @description 侧边栏内容组件，包含应用标题、任务列表和设置按钮。
 * @param {SidebarContentProps} props - 组件属性。
 * @returns {JSX.Element} 侧边栏内容的JSX元素。
 */
const SidebarContent: React.FC<SidebarContentProps> = ({ 
    isCollapsed, 
    taskLists, 
    activeListId, 
    onSelectList, 
    onUpdateList, 
    handleDragStart, 
    handleDrop, 
    onDragOver, 
    handleDragEnd, 
    dropIndicator, 
    draggedListId, 
    handleAddList, 
    onOpenSettings,
    onDeleteRequest 
}) => (
    <>
        <div className={`flex items-center h-[65px] border-b border-slate-200 dark:border-slate-800 flex-shrink-0 ${isCollapsed ? 'justify-center pl-1' : 'px-4'}`}>
            <div className="flex items-center gap-3 overflow-hidden">
                <TargetIcon className="w-8 h-8 text-indigo-500 flex-shrink-0"/>
                <span className={`font-bold text-lg whitespace-nowrap transition-opacity duration-200 text-slate-800 dark:text-slate-100 ${isCollapsed ? 'w-0 opacity-0' : 'opacity-100'}`}>
                    Supervised Todo
                </span>
            </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            <SectionTitle isCollapsed={isCollapsed}>任务列表</SectionTitle>
            <ul className="space-y-1">
                {taskLists.map((list: TaskList) => (
                    <TaskListItem 
                        key={list.id}
                        list={list}
                        isCollapsed={isCollapsed}
                        isActive={list.id === activeListId}
                        onSelect={() => onSelectList(list.id)}
                        onUpdateTitle={(newTitle: string) => onUpdateList(list.id, { title: newTitle })}
                        onDeleteRequest={(listId: string, listTitle: string) => onDeleteRequest(listId, listTitle)}
                        onDragStart={handleDragStart}
                        onDrop={handleDrop}
                        onDragOver={onDragOver}
                        onDragEnd={handleDragEnd}
                        dropIndicator={dropIndicator}
                        isDragging={draggedListId === list.id}
                    />
                ))}
            </ul>
            <div className="pt-2">
                <NavItem isCollapsed={isCollapsed} icon={<PlusSquareIcon className="w-6 h-6" />} label="添加新列表" onClick={handleAddList} />
            </div>
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
             <NavItem isCollapsed={isCollapsed} icon={<SettingsIcon className="w-6 h-6"/>} label="设置" onClick={onOpenSettings} />
        </div>
    </>
);

/**
 * @component Sidebar
 * @description 侧边栏组件。根据`isCollapsed`和`isMobileOpen`状态在桌面和移动设备上渲染不同的侧边栏视图。
 * @param {SidebarProps} props - 组件属性。
 * @returns {JSX.Element} 侧边栏的JSX元素。
 */
export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse, onOpenSettings, isMobileOpen, taskLists, activeListId, onSelectList, onAddList, onUpdateList, onDeleteList, onReorderLists }) => {
    const desktopClasses: string = `relative hidden lg:flex flex-col transition-all duration-300 ease-in-out border-r border-slate-200 dark:border-slate-800 ${isCollapsed ? 'w-24' : 'w-64'}`;
    const mobileClasses: string = `fixed top-0 left-0 h-full z-30 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 w-64 transition-transform duration-300 ease-in-out ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`;
    
    const [draggedListId, setDraggedListId] = useState<string | null>(null);
    const [dropIndicator, setDropIndicator] = useState<{ listId: string; position: 'before' | 'after' } | null>(null);
    
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
    const [listToDelete, setListToDelete] = useState<{ id: string; title: string } | null>(null);

    /**
     * 处理添加新列表的逻辑。
     */
    const handleAddList = () => {
        const newTitle = `新列表 ${taskLists.length + 1}`;
        onAddList(newTitle);
        console.debug("添加新列表:", newTitle);
    };

    /**
     * 处理拖放开始事件。
     * @param {React.DragEvent} e - 拖放事件对象。
     * @param {string} listId - 被拖动列表的ID。
     */
    const handleDragStart = (e: React.DragEvent, listId: string) => {
        setDraggedListId(listId);
        e.dataTransfer.effectAllowed = 'move';
        console.debug("开始拖拽任务列表:", listId);
    };

    /**
     * 处理拖动覆盖事件。
     * @param {React.DragEvent} e - 拖放事件对象。
     * @param {string} listId - 目标列表的ID。
     */
    const onDragOver = (e: React.DragEvent, listId: string) => {
        e.preventDefault();
        if (!draggedListId || draggedListId === listId) {
            setDropIndicator(null);
            return;
        }

        const dropZone = e.currentTarget as HTMLElement; 
        if (!dropZone) {
            setDropIndicator(null);
            return;
        }
        
        const dropRect = dropZone.getBoundingClientRect();
        const position = e.clientY < dropRect.top + dropRect.height / 2 ? 'before' : 'after';
        setDropIndicator({ listId, position });
    };

    /**
     * 处理拖放结束事件。
     */
    const handleDragEnd = () => {
        setDraggedListId(null);
        setDropIndicator(null);
        console.debug("任务列表拖拽结束。");
    };

    /**
     * 处理实际的放置事件。
     * @param {React.DragEvent} e - 拖放事件对象。
     * @param {string} targetListId - 目标列表的ID。
     */
    const handleDrop = (e: React.DragEvent, targetListId: string) => {
        e.preventDefault();
        if (!draggedListId || !dropIndicator) return;
        
        onReorderLists(draggedListId, targetListId, dropIndicator.position);
        console.debug(`任务列表 ${draggedListId} 放置到 ${targetListId}，位置: ${dropIndicator.position}`);
        handleDragEnd();
    };

    /**
     * 处理删除列表的请求，显示确认模态框。
     * @param {string} listId - 要删除的列表ID。
     * @param {string} listTitle - 要删除的列表标题。
     */
    const handleDeleteRequest = (listId: string, listTitle: string) => {
        if (taskLists.length <= 1) {
            alert("无法删除最后一个任务列表。");
            return;
        }
        setListToDelete({ id: listId, title: listTitle });
        setShowDeleteConfirm(true);
    };

    /**
     * 确认删除列表并执行删除操作。
     */
    const handleConfirmDelete = () => {
        if (listToDelete) {
            onDeleteList(listToDelete.id);
            console.debug("确认删除任务列表:", listToDelete.title);
            setListToDelete(null);
            setShowDeleteConfirm(false);
        }
    };

    /**
     * 取消删除列表操作。
     */
    const handleCancelDelete = () => {
        setListToDelete(null);
        setShowDeleteConfirm(false);
        console.debug("取消删除任务列表。");
    };

    return (
        <>
            {/* 桌面侧边栏 */}
            <aside className={desktopClasses}>
                <SidebarContent 
                    isCollapsed={isCollapsed} 
                    taskLists={taskLists}
                    activeListId={activeListId}
                    onSelectList={onSelectList}
                    onUpdateList={onUpdateList}
                    onDeleteRequest={handleDeleteRequest}
                    handleDragStart={handleDragStart}
                    handleDrop={handleDrop}
                    onDragOver={onDragOver}
                    handleDragEnd={handleDragEnd}
                    dropIndicator={dropIndicator}
                    draggedListId={draggedListId}
                    handleAddList={handleAddList}
                    onOpenSettings={onOpenSettings}
                />
                <button 
                    onClick={onToggleCollapse}
                    className="absolute top-1/2 -translate-y-1/2 -right-[14px] z-10 p-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-600 transition-all shadow-md"
                    aria-label={isCollapsed ? "展开侧边栏" : "折叠侧边栏"}
                >
                    {isCollapsed ? <ChevronsRightIcon className="w-4 h-4" /> : <ChevronsLeftIcon className="w-4 h-4" />}
                </button>
            </aside>
            {/* 移动侧边栏 */}
            <aside className={mobileClasses}>
                <SidebarContent 
                    isCollapsed={isCollapsed} 
                    taskLists={taskLists}
                    activeListId={activeListId}
                    onSelectList={onSelectList}
                    onUpdateList={onUpdateList}
                    onDeleteRequest={handleDeleteRequest}
                    handleDragStart={handleDragStart}
                    handleDrop={handleDrop}
                    onDragOver={onDragOver}
                    handleDragEnd={handleDragEnd}
                    dropIndicator={dropIndicator}
                    draggedListId={draggedListId}
                    handleAddList={handleAddList}
                    onOpenSettings={onOpenSettings}
                />
            </aside>

            <ConfirmationModal
                isOpen={showDeleteConfirm}
                title="确认删除任务列表"
                message={`确定要删除列表 "${listToDelete?.title || ''}" 及其所有任务吗？此操作无法撤销。`}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
                confirmButtonText="删除"
                cancelButtonText="取消"
                confirmButtonClass="bg-red-600 hover:bg-red-700"
            />
        </>
    );
};