import React from 'react';

// Using react-icons library for all icons.
// The className prop is supported directly by react-icons components.
import {
    FiLoader,
    FiList,
} from 'react-icons/fi';
// Fix: Corrected icon import from LuWand2 to LuWand.
import { LuWand } from 'react-icons/lu';
import { BsGripVertical } from 'react-icons/bs';


/**
 * @interface IconProps
 * @description Icon组件的属性接口。
 * @property {string} [className] - 应用于图标的CSS类名。
 */
interface IconProps { className?: string }

/**
 * @component LoaderIcon
 * @description 加载图标组件，带有旋转动画。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 加载图标的JSX元素。
 */
export const LoaderIcon: React.FC<IconProps> = ({ className }) => (
    <FiLoader className={`${className || ''} animate-spin`} />
);

// Re-exporting all icons from this central file to maintain consistency and add TSDoc.

/**
 * @component PlusIcon
 * @description 加号图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 加号图标的JSX元素。
 */
export { FiPlus as PlusIcon } from 'react-icons/fi';
/**
 * @component TrashIcon
 * @description 垃圾桶/删除图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 垃圾桶图标的JSX元素。
 */
export { FiTrash2 as TrashIcon } from 'react-icons/fi';
/**
 * @component PlayIcon
 * @description 播放图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 播放图标的JSX元素。
 */
export { FiPlay as PlayIcon } from 'react-icons/fi';
/**
 * @component PauseIcon
 * @description 暂停图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 暂停图标的JSX元素。
 */
export { FiPause as PauseIcon } from 'react-icons/fi';
/**
 * @component CheckCircleIcon
 * @description 勾选圆圈图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 勾选圆圈图标的JSX元素。
 */
export { FiCheckCircle as CheckCircleIcon } from 'react-icons/fi';
/**
 * @component CircleIcon
 * @description 空心圆圈图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 空心圆圈图标的JSX元素。
 */
export { FiCircle as CircleIcon } from 'react-icons/fi';
/**
 * @component EyeIcon
 * @description 眼睛图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 眼睛图标的JSX元素。
 */
export { FiEye as EyeIcon } from 'react-icons/fi';
/**
 * @component XIcon
 * @description 叉号图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 叉号图标的JSX元素。
 */
export { FiX as XIcon } from 'react-icons/fi';
/**
 * @component TargetIcon
 * @description 目标图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 目标图标的JSX元素。
 */
export { FiTarget as TargetIcon } from 'react-icons/fi';
/**
 * @component SendIcon
 * @description 发送图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 发送图标的JSX元素。
 */
export { FiSend as SendIcon } from 'react-icons/fi';
/**
 * @component ChevronRightIcon
 * @description 右箭头图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 右箭头图标的JSX元素。
 */
export { FiChevronRight as ChevronRightIcon } from 'react-icons/fi';
/**
 * @component ChevronDownIcon
 * @description 下箭头图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 下箭头图标的JSX元素。
 */
export { FiChevronDown as ChevronDownIcon } from 'react-icons/fi';
/**
 * @component PencilIcon
 * @description 铅笔/编辑图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 铅笔图标的JSX元素。
 */
export { FiEdit3 as PencilIcon } from 'react-icons/fi';
/**
 * @component SettingsIcon
 * @description 设置图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 设置图标的JSX元素。
 */
export { FiSettings as SettingsIcon } from 'react-icons/fi';
/**
 * @component MessageSquareIcon
 * @description 消息方块图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 消息方块图标的JSX元素。
 */
export { FiMessageSquare as MessageSquareIcon } from 'react-icons/fi';
/**
 * @component MenuIcon
 * @description 菜单图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 菜单图标的JSX元素。
 */
export { FiMenu as MenuIcon } from 'react-icons/fi';
/**
 * @component ChevronsLeftIcon
 * @description 双左箭头图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 双左箭头图标的JSX元素。
 */
export { FiChevronsLeft as ChevronsLeftIcon } from 'react-icons/fi';
/**
 * @component ChevronsRightIcon
 * @description 双右箭头图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 双右箭头图标的JSX元素。
 */
export { FiChevronsRight as ChevronsRightIcon } from 'react-icons/fi';
/**
 * @component FolderIcon
 * @description 文件夹图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 文件夹图标的JSX元素。
 */
export { FiFolder as FolderIcon } from 'react-icons/fi';
/**
 * @component ListIcon
 * @description 列表图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 列表图标的JSX元素。
 */
export { FiList as ListIcon } from 'react-icons/fi';
/**
 * @component PlusSquareIcon
 * @description 加号方块图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 加号方块图标的JSX元素。
 */
export { FiPlusSquare as PlusSquareIcon } from 'react-icons/fi';
/**
 * @component WandIcon
 * @description 魔杖图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 魔杖图标的JSX元素。
 */
export { LuWand as WandIcon } from 'react-icons/lu';
/**
 * @component DragHandleIcon
 * @description 拖拽把手图标。
 * @param {IconProps} props - 组件属性。
 * @returns {React.FC<IconProps>} 拖拽把手图标的JSX元素。
 */
export { BsGripVertical as DragHandleIcon } from 'react-icons/bs';