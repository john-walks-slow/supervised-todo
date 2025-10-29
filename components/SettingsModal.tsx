import React, { useState, useEffect } from 'react';
import type { Settings, SupervisionLevel, Task, ChatMessage } from '../types/types';
import { XIcon } from './Icons';

/**
 * @interface SliderProps
 * @description Slider组件的属性接口。
 * @property {string} label - 滑块的标签。
 * @property {number} value - 当前滑块的值。
 * @property {(value: number) => void} onChange - 值改变时的回调函数。
 * @property {string} helpText - 辅助说明文本。
 * @property {string} minLabel - 最小值标签。
 * @property {string} maxLabel - 最大值标签。
 * @property {number} [min=1] - 滑块的最小值。
 * @property {number} [max=100] - 滑块的最大值。
 * @property {number} [step=1] - 滑块的步长。
 * @property {string} [unit=''] - 值显示的单位。
 * @property {boolean} [invert=false] - 是否反转显示的值。
 */
interface SliderProps { 
    label: string; 
    value: number; 
    onChange: (value: number) => void; 
    helpText: string; 
    minLabel: string; 
    maxLabel: string;
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    invert?: boolean;
}

/**
 * @component Slider
 * @description 可配置的范围滑块组件，用于调整数值设置。
 * @param {SliderProps} props - 组件属性。
 * @returns {React.FC<SliderProps>} 滑块组件的JSX元素。
 */
const Slider: React.FC<SliderProps> = ({ label, value, onChange, helpText, minLabel, maxLabel, min = 1, max = 100, step = 1, unit = '', invert = false }) => {
    const displayValue = invert ? max - value + min : value;
    const percentage = ((value - min) / (max - min)) * 100;

    return (
        <div>
            <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
                <span className="text-sm font-semibold text-indigo-600 bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-400 rounded-md px-2 py-0.5 tabular-nums">{displayValue}{unit}</span>
            </div>
             <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer range-thumb:bg-indigo-600 dark:bg-slate-700"
                style={{ background: `linear-gradient(to right, #4f46e5 ${percentage}%, #cbd5e1 ${percentage}%)` }}
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>{minLabel}</span>
                <span>{maxLabel}</span>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{helpText}</p>
        </div>
    );
};

/**
 * @interface ToggleProps
 * @description Toggle组件的属性接口。
 * @property {string} label - 开关的标签。
 * @property {boolean} checked - 开关是否被选中。
 * @property {(checked: boolean) => void} onChange - 状态改变时的回调函数。
 * @property {string} helpText - 辅助说明文本。
 */
interface ToggleProps { label: string; checked: boolean; onChange: (checked: boolean) => void; helpText: string; }

/**
 * @component Toggle
 * @description 开关组件，用于布尔值设置。
 * @param {ToggleProps} props - 组件属性。
 * @returns {React.FC<ToggleProps>} 开关组件的JSX元素。
 */
const Toggle: React.FC<ToggleProps> = 
    ({ label, checked, onChange, helpText }) => (
    <div className="flex items-start justify-between">
        <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{helpText}</p>
        </div>
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'}`}
            role="switch"
            aria-checked={checked}
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    </div>
);

/**
 * @interface ButtonGroupProps
 * @description ButtonGroup组件的属性接口。
 * @property {string} label - 按钮组的标签。
 * @property {string} value - 当前选中的按钮值。
 * @property {{value: string, label: string}[]} options - 按钮选项数组。
 * @property {(value: any) => void} onChange - 选中值改变时的回调函数。
 */
interface ButtonGroupProps { label: string, value: string, options: {value: string, label: string}[], onChange: (value: string) => void }

/**
 * @component ButtonGroup
 * @description 按钮组组件，用于选择预设或特定选项。
 * @param {ButtonGroupProps} props - 组件属性。
 * @returns {React.FC<ButtonGroupProps>} 按钮组组件的JSX元素。
 */
const ButtonGroup: React.FC<ButtonGroupProps> =
    ({ label, value, options, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{label}</label>
        <div className="flex items-center bg-slate-200/80 rounded-lg p-0.5 w-full dark:bg-slate-900">
            {options.map(opt => (
                <button
                    key={opt.value}
                    onClick={() => onChange(opt.value)}
                    className={`flex-1 px-3 py-1 text-sm font-semibold rounded-md transition-colors ${
                        value === opt.value 
                        ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-200' 
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    </div>
);

/**
 * @interface SectionTitleProps
 * @description SectionTitle组件的属性接口。
 * @property {React.ReactNode} children - 标题内容。
 * @property {string} [className] - 额外的CSS类名。
 */
interface SectionTitleProps { children: React.ReactNode, className?: string }

/**
 * @component SectionTitle
 * @description 用于模态框中区分不同设置部分的标题组件。
 * @param {SectionTitleProps} props - 组件属性。
 * @returns {React.FC<SectionTitleProps>} 部分标题组件的JSX元素。
 */
const SectionTitle: React.FC<SectionTitleProps> = ({ children, className }) => (
    <h3 className={`text-xs font-bold uppercase text-slate-400 dark:text-slate-500 text-center ${className}`}>
        {children}
    </h3>
);

/**
 * @interface SettingsModalProps
 * @description SettingsModal组件的属性接口。
 * @property {Settings} settings - 当前的设置对象。
 * @property {(newSettings: Partial<Settings>) => void} onSettingsChange - 设置改变时的回调函数。
 * @property {() => void} onClose - 关闭模态框的回调函数。
 * @property {() => void} onClearTasks - 清除所有任务的回调函数。
 * @property {() => void} onClearChatHistory - 清除聊天历史的回调函数。
 * @property {Task[]} tasks - 当前的所有任务数据。
 * @property {ChatMessage[]} chatHistory - 当前的聊天历史数据。
 */
interface SettingsModalProps {
    settings: Settings;
    onSettingsChange: (newSettings: Partial<Settings>) => void;
    onClose: () => void;
    onClearTasks: () => void;
    onClearChatHistory: () => void;
    tasks: Task[];
    chatHistory: ChatMessage[];
}

/**
 * @component SettingsModal
 * @description 应用程序的设置模态框组件，允许用户配置通用设置和AI监督器行为。
 * @param {SettingsModalProps} props - 组件属性。
 * @returns {React.FC<SettingsModalProps>} 设置模态框的JSX元素。
 */
export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onSettingsChange, onClose, onClearTasks, onClearChatHistory, tasks, chatHistory }) => {
    const [activeTab, setActiveTab] = useState<'supervisor' | 'general'>('supervisor');
    const [isAdvancedVisible, setIsAdvancedVisible] = useState<boolean>(false);

    // 如果监督级别为“custom”，则默认显示高级设置
    useEffect(() => {
        if(settings.supervisionLevel === 'custom') {
            setIsAdvancedVisible(true);
        }
    }, [settings.supervisionLevel]);

    /**
     * 处理数据导出，将所有任务、聊天历史和设置导出为JSON文件。
     */
    const handleExport = () => {
        const data = {
            tasks,
            chatHistory,
            settings,
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `supervised-todo-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        console.debug("数据已导出。");
    };

    /**
     * 处理清除所有数据（任务和聊天历史）的操作。
     */
    const handleClearData = () => {
        if (window.confirm("确定要删除所有任务和聊天历史吗？此操作无法撤销。")) {
            onClearTasks();
            onClearChatHistory();
            onClose();
            console.debug("所有数据已清除。");
        }
    };
    
    return (
        <div 
            className="fixed inset-0 bg-slate-800/60 dark:bg-slate-950/70 flex items-center justify-center z-50 animate-fade-in backdrop-blur-sm"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-modal-title"
        >
            <div 
                className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md m-4 animate-slide-up flex flex-col max-h-[90vh]"
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
                <div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
                    <h2 id="settings-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">设置</h2>
                    <button onClick={onClose} className="p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" aria-label="关闭设置">
                        <XIcon className="w-5 h-5"/>
                    </button>
                </div>

                <div className="flex-shrink-0 border-b border-slate-200 dark:border-slate-700 px-4">
                    <div className="flex -mb-px">
                        <button onClick={() => setActiveTab('supervisor')} className={`py-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'supervisor' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`} aria-controls="supervisor-settings-panel" id="supervisor-tab" role="tab" aria-selected={activeTab === 'supervisor'}>
                            监督器
                        </button>
                        <button onClick={() => setActiveTab('general')} className={`py-3 px-4 text-sm font-semibold border-b-2 ${activeTab === 'general' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`} aria-controls="general-settings-panel" id="general-tab" role="tab" aria-selected={activeTab === 'general'}>
                            通用
                        </button>
                    </div>
                </div>
                
                <div className="flex-grow p-6 space-y-6 overflow-y-auto">
                    {activeTab === 'supervisor' && (
                        <div id="supervisor-settings-panel" role="tabpanel" aria-labelledby="supervisor-tab">
                            <ButtonGroup
                                label="监督级别"
                                value={settings.supervisionLevel === 'custom' ? '' : settings.supervisionLevel}
                                options={[
                                    { value: 'standard', label: '标准' },
                                    { value: 'strict', label: '严格' },
                                    { value: 'relentless', label: '无情' }
                                ]}
                                onChange={(val: string) => onSettingsChange({ supervisionLevel: val as SupervisionLevel })}
                            />
                            
                            {settings.supervisionLevel === 'custom' && !isAdvancedVisible &&
                                <p className="text-center text-sm text-slate-500">
                                    你正在使用自定义配置。
                                </p>
                            }

                            <div className="text-center">
                                <button 
                                    onClick={() => setIsAdvancedVisible(!isAdvancedVisible)}
                                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors mt-4"
                                    aria-expanded={isAdvancedVisible}
                                    aria-controls="advanced-supervisor-settings"
                                >
                                    {isAdvancedVisible ? '隐藏' : '显示'} 高级设置
                                </button>
                            </div>

                            {isAdvancedVisible && (
                                <div id="advanced-supervisor-settings" className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700 space-y-6 animate-fade-in">
                                    <SectionTitle>行为与个性</SectionTitle>
                                    <ButtonGroup
                                        label="监督器语气"
                                        value={settings.supervisorTone}
                                        options={[
                                            { value: 'fair', label: '公平' },
                                            { value: 'demanding', label: '要求高' },
                                            { value: 'harsh', label: '严厉' }
                                        ]}
                                        onChange={(val: string) => onSettingsChange({ supervisorTone: val as 'fair' | 'demanding' | 'harsh' })}
                                    />
                                    <Toggle
                                        label="挑战高估时间"
                                        checked={settings.challengeEstimates}
                                        onChange={(val: boolean) => onSettingsChange({ challengeEstimates: val })}
                                        helpText="监督器将质疑它认为过长的预估时间。"
                                    />
                                    <Toggle
                                        label="强制任务具体性"
                                        checked={settings.enforceSpecificity}
                                        onChange={(val: boolean) => onSettingsChange({ enforceSpecificity: val })}
                                        helpText="监督器将要求澄清或拆分模糊的任务。"
                                    />
                                    <Slider 
                                        label="进度检查间隔"
                                        value={settings.progressCheckInterval}
                                        min={0}
                                        max={60}
                                        step={5}
                                        onChange={(val: number) => onSettingsChange({ progressCheckInterval: val })}
                                        helpText="监督器在正在运行的任务上等待多久要求状态更新。"
                                        minLabel="禁用"
                                        maxLabel="60 分钟"
                                        unit=" 分钟"
                                    />
                                    <Toggle
                                        label="羞耻模式"
                                        checked={settings.shameMode}
                                        onChange={(val: boolean) => onSettingsChange({ shameMode: val })}
                                        helpText="启用残酷诚实和严厉的反馈，以达到最大效果。"
                                    />
                                    <SectionTitle className="pt-4 border-t border-slate-200 dark:border-slate-700">介入时机</SectionTitle>
                                    <Slider 
                                        label="介入间隔"
                                        value={18 - settings.interventionInterval} // 反转值用于UI滑块
                                        min={3}
                                        max={15}
                                        onChange={(val: number) => onSettingsChange({ interventionInterval: 18 - val })} // 存回时反转
                                        helpText="监督器检查你的频率。越短越具有侵扰性。"
                                        minLabel="平静 (15秒)"
                                        maxLabel="侵扰 (3秒)"
                                        unit="秒"
                                        invert={true}
                                    />
                                    <Slider 
                                        label="空闲超时"
                                        value={settings.idleTimeoutSeconds}
                                        min={5}
                                        max={120}
                                        step={5}
                                        onChange={(val: number) => onSettingsChange({ idleTimeoutSeconds: val })}
                                        helpText="你可以在监督器介入前不活动多久。"
                                        minLabel="激进 (5秒)"
                                        maxLabel="耐心 (120秒)"
                                        unit="秒"
                                    />
                                    <Slider 
                                        label="超时阈值"
                                        value={settings.overdueThresholdPercent}
                                        min={50}
                                        max={200}
                                        step={5}
                                        onChange={(val: number) => onSettingsChange({ overdueThresholdPercent: val })}
                                        helpText="当花费的时间超过预估时间的此百分比时介入。"
                                        minLabel="积极 (50%)"
                                        maxLabel="宽容 (200%)"
                                        unit="%"
                                    />
                                    <Slider 
                                        label="静默持续时间"
                                        value={settings.snoozeDurationMinutes}
                                        min={5}
                                        max={120}
                                        step={5}
                                        onChange={(val: number) => onSettingsChange({ snoozeDurationMinutes: val })}
                                        helpText="监督器将‘静默’（暂停主动介入）多长时间。"
                                        minLabel="小憩 (5分钟)"
                                        maxLabel="延长休息 (120分钟)"
                                        unit=" 分钟"
                                    />
                                </div>
                            )}
                        </div>
                    )}
                    {activeTab === 'general' && (
                        <div id="general-settings-panel" role="tabpanel" aria-labelledby="general-tab" className="space-y-6">
                            <SectionTitle>外观与行为</SectionTitle>
                            <ButtonGroup
                                label="主题"
                                value={settings.theme}
                                options={[
                                    { value: 'light', label: '亮色' },
                                    { value: 'dark', label: '暗色' },
                                    { value: 'system', label: '系统' }
                                ]}
                                onChange={(val: string) => onSettingsChange({ theme: val as 'light' | 'dark' | 'system' })}
                            />
                            <Toggle
                                label="显示已完成任务"
                                checked={settings.showCompletedTasks}
                                onChange={(val: boolean) => onSettingsChange({ showCompletedTasks: val })}
                                helpText="在主列表中切换已完成任务的可见性。"
                            />
                            <SectionTitle className="pt-4 border-t border-slate-200 dark:border-slate-700">数据管理</SectionTitle>
                            <div className="p-3 bg-slate-100 dark:bg-slate-900/50 rounded-lg space-y-3">
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    管理你的应用程序数据。你的任务和聊天历史存储在你的浏览器中。
                                </p>
                                <div className="flex gap-3">
                                    <button onClick={handleExport} className="flex-1 px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-700 dark:hover:bg-slate-600 hover:bg-slate-50 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200 transition-colors">
                                        导出数据
                                    </button>
                                     <button onClick={handleClearData} className="flex-1 px-3 py-2 text-sm font-semibold bg-red-100 hover:bg-red-200 border border-red-200 rounded-md text-red-800 transition-colors dark:bg-red-900/40 dark:hover:bg-red-900/60 dark:border-red-800/50 dark:text-red-300">
                                        清除所有数据...
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="flex-shrink-0 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-b-xl flex justify-end border-t border-slate-200 dark:border-slate-700">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md font-semibold text-white text-sm transition-colors"
                    >
                        完成
                    </button>
                </div>
            </div>
        </div>
    );
};