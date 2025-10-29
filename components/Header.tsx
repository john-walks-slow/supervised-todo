import React from 'react';
import { MessageSquareIcon, MenuIcon } from './Icons';

/**
 * @interface AppHeaderProps
 * @description AppHeader组件的属性接口。
 * @property {string} listTitle - 当前任务列表的标题。
 * @property {() => void} onToggleSupervisor - 切换监督器面板可见性的回调函数。
 * @property {() => void} onToggleMobileNav - 切换移动导航菜单可见性的回调函数。
 * @property {boolean} isSupervisorOpen - 监督器面板是否打开。
 * @property {boolean} hasUnreadMessages - 监督器是否有未读消息。
 */
interface AppHeaderProps {
    listTitle: string;
    onToggleSupervisor: () => void;
    onToggleMobileNav: () => void;
    isSupervisorOpen: boolean;
    hasUnreadMessages: boolean;
}

/**
 * @component Header
 * @description 应用的顶部标题栏组件，包含列表标题和操作按钮（切换监督器、移动导航）。
 * @param {AppHeaderProps} props - 组件属性。
 * @returns {React.FC<AppHeaderProps>} 应用头部组件的JSX元素。
 */
export const Header: React.FC<AppHeaderProps> = ({ listTitle, onToggleSupervisor, onToggleMobileNav, isSupervisorOpen, hasUnreadMessages }) => {
  return (
    <header className="flex-shrink-0 w-full border-b border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between p-4 h-[65px]">
        <div className="flex items-center gap-2">
            {/* Hamburger for mobile, hidden on larger screens */}
            <button 
              onClick={onToggleMobileNav}
              className="p-2 -ml-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 lg:hidden" 
              aria-label="打开导航"
            >
                <MenuIcon className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              {listTitle}
            </h1>
        </div>
        <div className="flex items-center gap-2">
            <button 
              onClick={onToggleSupervisor}
              className="relative p-2 rounded-full text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
              aria-label={isSupervisorOpen ? "隐藏监督器" : "显示监督器"}
            >
                <MessageSquareIcon className="w-5 h-5" />
                {hasUnreadMessages && (
                    <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-white dark:ring-slate-900" />
                )}
            </button>
        </div>
      </div>
    </header>
  );
};