import { useEffect, useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const TaskCard = ({
  task,
  onOpen,
  onToggle,
  moveActive,
  isMoving,
  onPickUp,
  onPlaceBefore,
  onCancelMove,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id });

  const style = { transform: CSS.Transform.toString(transform), transition };

  const clickTimer = useRef(null);
  useEffect(() => () => clearTimeout(clickTimer.current), []);

  const handleToggle = async (e) => {
    try {
      await onToggle(task._id, e.target.checked);
    } catch (err) {
      alert(err.response?.data?.error || "Could not update task");
    }
  };

  // modal on single click and wait for double click
  const handleTitleClick = () => {
    if (moveActive) return;
    clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => onOpen(task._id), 250);
  };

  const handleDoubleClick = (e) => {
    clearTimeout(clickTimer.current);
    if (moveActive) return;
    // task does not lift when click on checkbox and handle
    if (e.target.closest("input") || e.target.closest("[data-drag-handle]")) return;
    onPickUp(task._id);
  };

  // in move mode : click on self exit and click on another add to its upper position
  const handleCardClick = () => {
    if (!moveActive) return;
    if (isMoving) onCancelMove();
    else onPlaceBefore(task._id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={handleCardClick}
      onDoubleClick={handleDoubleClick}
      title={moveActive ? undefined : "Double-click to move"}
      className={`group flex items-start gap-2 border-2 border-ink rounded-xl p-3 bg-cream select-none shadow-[2px_2px_0_rgba(14,14,16,0.10)] hover:-translate-y-0.5 hover:shadow-[3px_4px_0_rgba(14,14,16,0.16)] transition-all duration-200 ${
        isDragging ? "opacity-25 scale-[0.98] shadow-none" : ""
      } ${
        isMoving
          ? "ring-4 ring-lime bg-lime/40"
          : moveActive
          ? "cursor-pointer hover:bg-lime/40"
          : "hover:bg-lime/30"
      }`}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        data-drag-handle
        aria-label={`Drag "${task.title}"`}
        title="Drag task"
        {...attributes}
        {...listeners}
        className="mt-0.5 grid grid-cols-2 gap-0.75 w-5 h-6 shrink-0 cursor-grab active:cursor-grabbing touch-none items-center justify-items-center opacity-55 group-hover:opacity-100 transition-opacity"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <span key={index} className="w-1 h-1 rounded-full bg-ink" />
        ))}
      </button>

      <input
        type="checkbox"
        checked={task.completed}
        onChange={handleToggle}
        disabled={moveActive}
        aria-label={`Mark "${task.title}" as complete`}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-ink"
      />

      <button
        onClick={handleTitleClick}
        className="flex-1 min-w-0 text-left flex items-start justify-between gap-2 cursor-pointer"
      >
        <span className="min-w-0 wrap-break-word">{task.title}</span>
        {task.description?.trim() && (
          <span title="Has description" aria-label="Has description" className="text-muted shrink-0">
            ≡
          </span>
        )}
      </button>
    </div>
  );
};

export default TaskCard;