import { useState, useCallback } from 'react';

/**
 * @typedef {Object} DropIndicator
 * @property {string} taskId - 目标任务的ID。
 * @property {'before' | 'after' | 'on'} position - 拖放位置相对于目标任务。
 */
type DropIndicator = { taskId: string; position: 'before' | 'after' | 'on' } | null;

/**
 * @interface UseDragAndDropProps
 * @description `useDragAndDrop` hook 的属性接口。
 * @property {(draggedTaskId: string, targetTaskId: string, position: 'before' | 'after' | 'on') => void} onDrop - 处理实际放置操作的回调函数。
 */
interface UseDragAndDropProps {
  onDrop: (draggedTaskId: string, targetTaskId: string, position: 'before' | 'after' | 'on') => void;
}

/**
 * @function useDragAndDrop
 * @description 实现了拖放功能（DND）的自定义Hook，用于管理任务的拖拽状态和放置逻辑。
 * @param {UseDragAndDropProps} props - Hook的属性。
 * @returns {{
 *   draggedTaskId: string | null,
 *   dropIndicator: DropIndicator,
 *   onDragStart: (e: React.DragEvent, taskId: string) => void,
 *   onDragOver: (e: React.DragEvent, taskId: string) => void,
 *   onDragEnd: (e: React.DragEvent) => void,
 *   onDrop: (e: React.DragEvent, targetTaskId: string) => void,
 * }} 包含拖放状态和回调函数的SatefulObject。
 */
export const useDragAndDrop = ({ onDrop }: UseDragAndDropProps) => {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropIndicator, setDropIndicator] = useState<DropIndicator>(null);

  /**
   * 处理拖拽开始事件。
   * @param {React.DragEvent} e - 拖拽事件对象。
   * @param {string} taskId - 被拖拽任务的ID。
   */
  const handleDragStart = useCallback((e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
    console.debug(`开始拖拽任务: ${taskId}`);
  }, []);

  /**
   * 处理拖拽悬停事件。
   * @param {React.DragEvent} e - 拖拽事件对象。
   * @param {string} taskId - 目标任务的ID。
   */
  const handleDragOver = useCallback((e: React.DragEvent, taskId: string) => {
    e.preventDefault();
    if (!draggedTaskId || draggedTaskId === taskId) {
      setDropIndicator(null);
      return;
    }

    e.dataTransfer.dropEffect = 'move';

    const dropZone = (e.nativeEvent.target as HTMLElement).closest('li');
    if (!dropZone) {
        setDropIndicator(null);
        return;
    }

    const dropRect = dropZone.getBoundingClientRect();
    const dropY = e.clientY;
    const verticalMiddle = dropRect.top + dropRect.height / 2;
    // 定义嵌套区域，例如距离顶部或底部25%的区域
    const nestThreshold = dropRect.height * 0.25;

    let position: 'before' | 'after' | 'on' = 'after';
    if (dropY < verticalMiddle - nestThreshold) {
      position = 'before';
    } else if (dropY > verticalMiddle + nestThreshold) {
      position = 'after';
    } else {
      position = 'on'; // 放置在任务内部，作为子任务
    }
    
    setDropIndicator({ taskId, position });
  }, [draggedTaskId]);

  /**
   * 处理拖拽结束事件，清除拖拽状态。
   * @param {React.DragEvent} e - 拖拽事件对象。
   */
  const handleDragEnd = useCallback((e: React.DragEvent) => {
    setDraggedTaskId(null);
    setDropIndicator(null);
    console.debug("拖拽结束。");
  }, []);

  /**
   * 处理实际放置事件。
   * @param {React.DragEvent} e - 拖拽事件对象。
   * @param {string} targetTaskId - 目标任务的ID。
   */
  const handleDrop = useCallback((e: React.DragEvent, targetTaskId: string) => {
    e.preventDefault();
    if (!draggedTaskId || !dropIndicator) return;
    
    const { taskId, position } = dropIndicator;
    // 确保放置的目标任务ID与指示器指示的任务ID一致
    if (taskId !== targetTaskId) {
        console.warn("放置的目标任务ID与指示器不匹配。");
        return;
    }

    onDrop(draggedTaskId, targetTaskId, position);
    console.debug(`任务 ${draggedTaskId} 放置到 ${targetTaskId}，位置: ${position}`);
    
    handleDragEnd(e);
  }, [draggedTaskId, dropIndicator, onDrop, handleDragEnd]);

  return {
    draggedTaskId,
    dropIndicator,
    onDragStart: handleDragStart,
    onDragOver: handleDragOver,
    onDragEnd: handleDragEnd,
    onDrop: handleDrop,
  };
};