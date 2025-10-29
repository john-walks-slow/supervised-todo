import React, { useState } from 'react';
import { PlusIcon } from './Icons';

/**
 * @interface NewTaskFormProps
 * @description 新任务表单组件的属性接口。
 * @property {(title: string, estimatedTime: number) => void} onAddTask - 添加新任务的回调函数。
 */
interface NewTaskFormProps {
    onAddTask: (title: string, estimatedTime: number) => void;
}

/**
 * @component NewTaskForm
 * @description 用于添加新任务的表单组件。
 * @param {NewTaskFormProps} props - 组件属性。
 * @returns {React.FC<NewTaskFormProps>} 新任务表单的JSX元素。
 */
export const NewTaskForm: React.FC<NewTaskFormProps> = ({ onAddTask }) => {
    const [title, setTitle] = useState<string>('');
    const [estTime, setEstTime] = useState<string>('');

    /**
     * 处理表单提交事件，添加新任务并重置表单。
     * @param {React.FormEvent} e - 表单事件对象。
     */
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        
        const estimatedTime = parseInt(estTime, 10);
        onAddTask(
            title.trim(), 
            isNaN(estimatedTime) || estimatedTime <= 0 ? 0 : estimatedTime
        );

        setTitle('');
        setEstTime('');
    };

    return (
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
            <form onSubmit={handleSubmit}>
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg focus-within:ring-2 focus-within:ring-indigo-400 transition">
                    <input
                        type="text"
                        value={title}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                        placeholder="添加新任务..."
                        className="flex-grow bg-transparent focus:outline-none text-slate-800 placeholder-slate-400 p-3 dark:text-slate-200 dark:placeholder-slate-500"
                        aria-label="新任务标题"
                    />
                    <input
                        type="number"
                        value={estTime}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEstTime(e.target.value)}
                        placeholder="分钟"
                        className="w-20 bg-white/80 dark:bg-slate-700 rounded-md p-1 mx-2 text-center focus:outline-none text-sm"
                        min="1"
                        aria-label="预计时间（分钟）"
                    />
                     <button 
                        type="submit" 
                        className="p-3 text-slate-400 hover:text-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors dark:text-slate-500 dark:hover:text-indigo-400"
                        disabled={!title.trim()}
                        aria-label="添加任务"
                    >
                        <PlusIcon className="w-6 h-6"/>
                    </button>
                </div>
            </form>
        </div>
    );
};