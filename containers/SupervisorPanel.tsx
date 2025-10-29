import React from 'react';
import { SupervisorChat } from '../components/SupervisorChat';
import type { ChatMessage, SupervisorAction } from '../types/types';

/**
 * @interface SupervisorPanelProps
 * @description SupervisorPanel组件的属性接口。
 * @property {ChatMessage[]} messages - 要显示的聊天消息数组。
 * @property {(message: string) => void} onSendMessage - 发送消息的回调函数。
 * @property {boolean} isTyping - AI当前是否正在打字。
 * @property {(messageId: string, action: SupervisorAction) => void} onAcceptAction - 接受AI建议操作的回调函数。
 * @property {(messageId: string) => void} onRejectAction - 拒绝AI建议操作的回调函数。
 * @property {() => void} onClose - 关闭面板的回调函数。
 * @property {() => void} onToggleSnooze - 切换AI监督器静默模式的回调函数。
 * @property {boolean} isSnoozed - AI监督器是否处于静默模式。
 * @property {string | null} snoozeTimeLeft - 静默模式剩余时间（格式化字符串），如果未静默则为null。
 */
interface SupervisorPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isTyping: boolean;
  onAcceptAction: (messageId: string, action: SupervisorAction) => void;
  onRejectAction: (messageId: string) => void;
  onClose: () => void;
  onToggleSnooze: () => void;
  isSnoozed: boolean;
  snoozeTimeLeft: string | null;
}

/**
 * @component SupervisorPanel
 * @description 监督器面板容器组件，负责渲染SupervisorChat并传递必要的props。
 * @param {SupervisorPanelProps} props - 组件属性。
 * @returns {React.FC<SupervisorPanelProps>} 监督器面板的JSX元素。
 */
export const SupervisorPanel: React.FC<SupervisorPanelProps> = ({
  messages,
  onSendMessage,
  isTyping,
  onAcceptAction,
  onRejectAction,
  onClose,
  onToggleSnooze,
  isSnoozed,
  snoozeTimeLeft,
}) => {
  return (
    <div className="bg-white dark:bg-slate-800 flex flex-col min-h-0 h-full border-l border-slate-200 dark:border-slate-800">
      <SupervisorChat 
        messages={messages}
        onSendMessage={onSendMessage}
        isTyping={isTyping}
        onAcceptAction={onAcceptAction}
        onRejectAction={onRejectAction}
        onClose={onClose}
        onToggleSnooze={onToggleSnooze}
        isSnoozed={isSnoozed}
        snoozeTimeLeft={snoozeTimeLeft}
      />
    </div>
  );
};