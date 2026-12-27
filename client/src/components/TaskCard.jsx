const TaskCard = ({ task, onOpen, onToggleTask }) => {
  const handleToggle = async (e) => {
    try {
      await onToggleTask(task._id, e.target.checked);
    } catch (err) {
      alert(err.response?.data?.error || "Could not update task");
    }
  };

  return (
    <div className="flex items-start gap-3 border-2 border-ink rounded-lg p-3 bg-cream hover:bg-lime/40 transition">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={handleToggle}
        aria-label={`Mark "${task.title}" as complete`}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-ink"
      />

      <button
        onClick={() => onOpen(task._id)}
        className="flex-1 min-w-0 text-left flex items-start justify-between gap-2 cursor-pointer"
      >
        <span className="min-w-0 wrap-break-word">{task.title}</span>
        {task.description?.trim() && (
          <span
            title="Has description"
            aria-label="Has description"
            className="text-muted shrink-0"
          >
            ≡
          </span>
        )}
      </button>
    </div>
  );
};

export default TaskCard;