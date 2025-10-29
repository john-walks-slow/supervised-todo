import { useState, useEffect } from 'react';
import type { Settings, SupervisionLevel } from '../types/types';

/**
 * @typedef {Object} PresetSettings
 * @description 预设监督级别的配置接口。
 * @property {'fair' | 'demanding' | 'harsh'} supervisorTone - 监督器语气。
 * @property {boolean} challengeEstimates - 是否挑战过高的预估时间。
 * @property {boolean} enforceSpecificity - 是否强制任务具体性。
 * @property {number} progressCheckInterval - 任务进行中检查的间隔（分钟，0为禁用）。
 * @property {number} interventionInterval - 监督器介入检查的频率（秒）。
 * @property {number} idleTimeoutSeconds - 触发介入前的空闲时间（秒）。
 * @property {number} overdueThresholdPercent - 超出预计时间百分比时触发介入。
 * @property {boolean} shameMode - 是否启用羞耻模式（严厉反馈）。
 * @property {number} snoozeDurationMinutes - 静默模式的持续时间（分钟）。
 */
type PresetSettings = Omit<Settings, 'supervisionLevel' | 'theme' | 'showCompletedTasks' | 'snoozeUntil'>;

/**
 * @constant PRESETS
 * @description 预设的监督级别配置。
 * @type {Record<'standard' | 'strict' | 'relentless', PresetSettings>}
 */
const PRESETS: Record<'standard' | 'strict' | 'relentless', PresetSettings> = {
  standard: {
    supervisorTone: 'fair',
    challengeEstimates: false,
    enforceSpecificity: false,
    progressCheckInterval: 0,
    interventionInterval: 12, // seconds
    idleTimeoutSeconds: 60,   // seconds
    overdueThresholdPercent: 150, // percent
    shameMode: false,
    snoozeDurationMinutes: 30, // minutes
  },
  strict: {
    supervisorTone: 'demanding',
    challengeEstimates: true,
    enforceSpecificity: true,
    progressCheckInterval: 20, // minutes
    interventionInterval: 8,   // seconds
    idleTimeoutSeconds: 30,    // seconds
    overdueThresholdPercent: 100, // percent
    shameMode: false,
    snoozeDurationMinutes: 15, // minutes
  },
  relentless: {
    supervisorTone: 'harsh',
    challengeEstimates: true,
    enforceSpecificity: true,
    progressCheckInterval: 10, // minutes
    interventionInterval: 4,   // seconds
    idleTimeoutSeconds: 10,    // seconds
    overdueThresholdPercent: 75,  // percent
    shameMode: true,
    snoozeDurationMinutes: 5,  // minutes
  },
};

/**
 * @constant DEFAULT_SETTINGS
 * @description 应用的默认设置。
 * @type {Settings}
 */
const DEFAULT_SETTINGS: Settings = {
  // General
  theme: 'system',
  showCompletedTasks: true,
  // Supervisor
  supervisionLevel: 'standard',
  snoozeUntil: null,
  snoozeDurationMinutes: 30,
  ...PRESETS.standard,
};

/**
 * @function getPresetMatch
 * @description 检查给定的设置是否与某个预设级别匹配。
 * @param {Partial<Settings>} settings - 要检查的设置对象。
 * @returns {SupervisionLevel} 匹配的预设级别，如果无匹配则为'custom'。
 */
const getPresetMatch = (settings: Partial<Settings>): SupervisionLevel => {
    // 明确定义预设级别的类型数组
    const levels: Array<'standard' | 'strict' | 'relentless'> = ['standard', 'strict', 'relentless'];
    
    for (const level of levels) {
        const preset = PRESETS[level];
        // 比较除通用设置、snoozeUntil和supervisionLevel外的所有监督器相关设置
        const isMatch = (Object.keys(preset) as Array<keyof typeof preset>).every(
            (key) => preset[key] === settings[key]
        );
        if (isMatch) {
            return level;
        }
    }
    return 'custom';
};

/**
 * @function useSettings
 * @description 管理应用全局设置的自定义Hook，包括主题、任务显示和AI监督器配置。
 * @returns {{
 *   settings: Settings,
 *   updateSettings: (newSettings: Partial<Settings>) => void,
 * }} 包含设置状态和更新函数StatefulObject。
 */
export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(() => {
    const savedSettings = localStorage.getItem('supervisorSettings');
    try {
      if (savedSettings) {
        let parsed = JSON.parse(savedSettings);
        
        // 迁移：如果加载旧的设置对象，推导完整的状态。
        // 这确保了从旧版本或不完整的设置中正确填充所有字段。
        if (!('supervisorTone' in parsed)) {
            const level: 'standard' | 'strict' | 'relentless' = (parsed.supervisionLevel || 'standard') as 'standard' | 'strict' | 'relentless';
            parsed = { 
                ...DEFAULT_SETTINGS, 
                ...PRESETS[level], 
                ...parsed, 
                supervisionLevel: level 
            };
        }

        // 确保 supervisionLevel 正确反映了当前的自定义设置
        if (!('supervisionLevel' in parsed)) {
            parsed.supervisionLevel = getPresetMatch(parsed);
        }

        // 迁移：确保新的静默属性存在
        if (!('snoozeUntil' in parsed)) {
            parsed.snoozeUntil = DEFAULT_SETTINGS.snoozeUntil;
        }
        if (!('snoozeDurationMinutes' in parsed)) {
            parsed.snoozeDurationMinutes = DEFAULT_SETTINGS.snoozeDurationMinutes;
        }
        
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch (error) {
        console.error("解析本地存储的 supervisorSettings 失败:", error);
      // 忽略解析错误并返回默认值
    }
    return DEFAULT_SETTINGS;
  });

  // 将设置保存到 localStorage
  useEffect(() => {
    localStorage.setItem('supervisorSettings', JSON.stringify(settings));
  }, [settings]);
  
  /**
   * 更新应用设置。如果选中了预设级别，则应用所有预设值。
   * @param {Partial<Settings>} newSettings - 要更新的部分设置。
   */
  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => {
      let updated: Settings = { ...prev, ...newSettings };

      const newLevel = newSettings.supervisionLevel;
      if (newLevel && newLevel !== 'custom') {
        // 选中了预设，应用所有其值。
        updated = { ...updated, ...PRESETS[newLevel], supervisionLevel: newLevel };
      } else if (!('supervisionLevel' in newSettings)) {
        // 更改了粒度设置，但未更改级别下拉菜单本身。
        // 判断当前是否匹配某个预设或为“custom”。
        updated.supervisionLevel = getPresetMatch(updated);
      }

      return updated;
    });
  };

  return { settings, updateSettings };
};