// components/ConfirmationModal.tsx
import React from 'react';
import { XIcon } from './Icons';

/**
 * @interface ConfirmationModalProps
 * @description 确认模态框组件的属性接口。
 * @property {boolean} isOpen - 模态框是否打开。
 * @property {string} title - 模态框的标题。
 * @property {string} message - 模态框中显示的消息内容。
 * @property {() => void} onConfirm - 点击确认按钮时的回调函数。
 * @property {() => void} onCancel - 点击取消按钮或背景时的回调函数。
 * @property {string} [confirmButtonText='Confirm'] - 确认按钮的文本。
 * @property {string} [cancelButtonText='Cancel'] - 取消按钮的文本。
 * @property {string} [confirmButtonClass='bg-red-600 hover:bg-red-700'] - 确认按钮的额外CSS类名。
 */
interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonClass?: string;
}

/**
 * @component ConfirmationModal
 * @description 一个可复用的确认模态框组件，用于在执行潜在破坏性操作前向用户寻求确认。
 * @param {ConfirmationModalProps} props - 组件属性。
 * @returns {React.FC<ConfirmationModalProps>} 确认模态框的JSX元素。
 */
export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmButtonText = '确认',
  cancelButtonText = '取消',
  confirmButtonClass = 'bg-red-600 hover:bg-red-700',
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-800/60 dark:bg-slate-950/70 flex items-center justify-center z-50 animate-fade-in backdrop-blur-sm"
      onClick={onCancel} // 点击外部区域取消模态框
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmation-modal-title"
      aria-describedby="confirmation-modal-description"
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-sm m-4 animate-slide-up flex flex-col"
        onClick={(e: React.MouseEvent) => e.stopPropagation()} // 阻止内部点击关闭模态框
      >
        <div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h3 id="confirmation-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          <button
            onClick={onCancel}
            className="p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="关闭"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        <div id="confirmation-modal-description" className="flex-grow p-6 text-sm text-slate-700 dark:text-slate-300">
          <p>{message}</p>
        </div>
        <div className="flex-shrink-0 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-b-xl flex justify-end space-x-3 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-md font-semibold text-slate-700 text-sm transition-colors dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200"
          >
            {cancelButtonText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-md font-semibold text-white text-sm transition-colors ${confirmButtonClass}`}
          >
            {confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};