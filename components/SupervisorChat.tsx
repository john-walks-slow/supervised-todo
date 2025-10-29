import React, { useState, useEffect, useRef } from 'react';
import type { ChatMessage, SupervisorAction } from '../types/types';
import { EyeIcon, LoaderIcon, SendIcon, XIcon } from './Icons';

/**
 * @interface SimpleMarkdownProps
 * @description SimpleMarkdown组件的属性接口。
 * @property {string} text - 包含简单Markdown格式（如粗体和列表）的文本。
 */
interface SimpleMarkdownProps { text: string }

/**
 * @component SimpleMarkdown
 * @description 一个简单的Markdown解析器，用于处理粗体文本和列表项。
 * @param {SimpleMarkdownProps} props - 组件属性。
 * @returns {React.FC<SimpleMarkdownProps>} 渲染后的Markdown文本的JSX元素。
 */
const SimpleMarkdown: React.FC<SimpleMarkdownProps> = ({ text }) => {
    // 将文本按行分割，并处理粗体和列表
    return (
        <div>
            {text.split('\n').map((line, i) => {
                 // 处理粗体文本
                 const parts = line.split(/(\*\*.*?\*\*)/g).map((part, j) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={j}>{part.slice(2, -2)}</strong>;
                    }
                    return part;
                });

                // 处理列表项
                if (line.trim().startsWith('- ')) {
                    // 对于列表项，将 `- ` 移除后作为列表内容
                    return <li key={i} className="ml-4 list-disc">{parts.slice(1)}</li>;
                }
                // 对于普通段落
                return <p key={i} className="mb-2 last:mb-0">{parts}</p>;
            })}
        </div>
    );
};

/**
 * @interface SupervisorChatProps
 * @description SupervisorChat组件的属性接口。
 * @property {ChatMessage[]} messages - 要显示的聊天消息数组。
 * @property {(message: string) => void} onSendMessage - 发送消息的回调函数。
 * @property {boolean} isTyping - AI当前是否正在打字。
 * @property {(messageId: string, action: SupervisorAction) => void} onAcceptAction - 接受AI建议操作的回调函数。
 * @property {(messageId: string) => void} onRejectAction - 拒绝AI建议操作的回调函数。
 * @property {() => void} onClose - 关闭聊天面板的回调函数。
 * @property {() => void} onToggleSnooze - 切换AI监督器静默模式的回调函数。
 * @property {boolean} isSnoozed - AI监督器是否处于静默模式。
 * @property {string | null} snoozeTimeLeft - 静默模式剩余时间（格式化字符串），如果未静默则为null。
 */
interface SupervisorChatProps {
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
 * @component SupervisorChat
 * @description 监督器聊天界面组件，显示AI和用户的消息，并提供消息输入和操作接受/拒绝功能。
 * @param {SupervisorChatProps} props - 组件属性。
 * @returns {React.FC<SupervisorChatProps>} 监督器聊天界面的JSX元素。
 */
export const SupervisorChat: React.FC<SupervisorChatProps> = ({ messages, onSendMessage, isTyping, onAcceptAction, onRejectAction, onClose, onToggleSnooze, isSnoozed, snoozeTimeLeft }) => {
    const [input, setInput] = useState<string>('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    /**
     * 滚动到聊天消息底部。
     */
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // 消息更新或AI打字时滚动到底部
    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    /**
     * 处理消息发送表单的提交事件。
     * @param {React.FormEvent} e - 表单事件对象。
     */
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isTyping) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">监督器</h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onToggleSnooze}
                        className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${isSnoozed ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400' : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'}`}
                        aria-label={isSnoozed ? `静默 ${snoozeTimeLeft} 后解除` : "静默监督器"}
                    >
                        {isSnoozed ? `静默 ${snoozeTimeLeft}` : '静默'}
                    </button>
                    <button 
                        onClick={onClose} 
                        className="p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                        aria-label="关闭监督器面板"
                    >
                        <XIcon className="w-5 h-5"/>
                    </button>
                </div>
            </div>
            <div className="flex-grow p-4 overflow-y-auto">
                <div className="space-y-4">
                    {messages.map((msg: ChatMessage) => (
                        <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender === 'ai' && (
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 dark:bg-slate-600 flex items-center justify-center self-start">
                                    <EyeIcon className="w-5 h-5 text-white" />
                                </div>
                            )}
                            <div className={`max-w-xs md:max-w-md lg:max-w-sm xl:max-w-md p-3 rounded-2xl text-sm transition-colors ${
                                msg.sender === 'user' 
                                ? 'bg-indigo-600 text-white rounded-br-lg' 
                                : 'bg-slate-200 text-slate-800 rounded-bl-lg dark:bg-slate-700 dark:text-slate-200'
                            }`}>
                                <SimpleMarkdown text={msg.text} />
                                {msg.proposedAction && msg.actionState === 'pending' && (
                                    <div className="mt-3 pt-3 border-t border-slate-300/70 dark:border-slate-600/70 flex justify-end gap-2">
                                        <button onClick={() => onRejectAction(msg.id)} className="px-3 py-1 text-xs font-semibold bg-white/80 hover:bg-white rounded-md text-slate-700 transition-colors dark:bg-slate-500/80 dark:hover:bg-slate-500 dark:text-slate-200">拒绝</button>
                                        <button onClick={() => onAcceptAction(msg.id, msg.proposedAction!)} className="px-3 py-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 rounded-md text-white transition-colors">接受</button>
                                    </div>
                                )}
                                {msg.actionState === 'accepted' && (
                                    <div className="mt-2 text-xs font-semibold text-green-700 dark:text-green-500">操作已接受。</div>
                                )}
                                {msg.actionState === 'rejected' && (
                                    <div className="mt-2 text-xs font-semibold text-red-700 dark:text-red-500">操作已拒绝。</div>
                                )}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex items-end gap-2 justify-start">
                             <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 dark:bg-slate-600 flex items-center justify-center">
                                <EyeIcon className="w-5 h-5 text-white" />
                            </div>
                            <div className="p-3 rounded-2xl bg-slate-200 rounded-bl-lg dark:bg-slate-700">
                                <LoaderIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                            </div>
                        </div>
                    )}
                </div>
                <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                <form onSubmit={handleSubmit}>
                    <div className="flex items-center bg-slate-100 rounded-lg focus-within:ring-2 focus-within:ring-indigo-400 transition dark:bg-slate-800 dark:focus-within:ring-indigo-500">
                        <input
                            type="text"
                            value={input}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
                            placeholder="与你的监督器聊天..."
                            className="flex-grow bg-transparent p-3 focus:outline-none text-slate-800 placeholder-slate-400 dark:text-slate-200 dark:placeholder-slate-500"
                            aria-label="与监督器聊天"
                            disabled={isTyping}
                        />
                        <button 
                            type="submit" 
                            className="p-3 text-slate-400 hover:text-indigo-600 disabled:opacity-50 dark:text-slate-500 dark:hover:text-indigo-500"
                            disabled={!input.trim() || isTyping}
                            aria-label="发送消息"
                        >
                            <SendIcon className="w-5 h-5"/>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};