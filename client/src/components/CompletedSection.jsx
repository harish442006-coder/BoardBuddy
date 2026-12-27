import { useState } from "react";

const CompletedSection = ({ tasks, onToggle, onDelete, onClear, onOpen }) => {
  const [open, setOpen] = useState(false);

  const handleToggle = async (task, checked) => {
    try {
      await onToggle(task._id, checked);
    } catch (err) {
      alert(err.response?.data?.error || "Could not update task");
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await onDelete(task._id);
    } catch (err) {
      alert(err.response?.data?.error || "Could not delete task");
    }
  };

  const handleClear = async () => {
    const n = tasks.length;
    if (!window.confirm(`Permanently delete ${n} completed task${n === 1 ? "" : "s"}?`)) return;
    try {
      await onClear();
    } catch (err) {
      alert(err.response?.data?.error || "Could not clear completed tasks");
    }
  };

  return (
    <section className="mt-6 border-2 border-ink rounded-xl bg-[#e6e2d3]">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between p-4 font-bold cursor-pointer"
      >
        <span>Completed ({tasks.length})</span>
        <span aria-hidden="true">{open ? "▾" : "▸"}</span>
      </button>

      {open && (
        <div className="px-4 pb-4">
          <ul className="flex flex-col gap-2 mb-4">
            {tasks.map((task) => (
              <li
                key={task._id}
                className="flex items-center gap-3 bg-white border-2 border-ink rounded-lg p-3"
              >
                <input
                  type="checkbox"
                  checked
                  onChange={(e) => handleToggle(task, e.target.checked)}
                  aria-label={`Mark "${task.title}" as not complete`}
                  className="h-5 w-5 shrink-0 cursor-pointer accent-ink"
                />
                <button
                  onClick={() => onOpen(task._id)}
                  className="flex-1 min-w-0 text-left line-through text-muted wrap-break-word cursor-pointer"
                >
                  {task.title}
                </button>
                <button
                  onClick={() => handleDelete(task)}
                  className="text-sm underline text-[#c2255c] shrink-0 cursor-pointer"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>

          <button
            onClick={handleClear}
            className="bg-pink border-2 border-ink rounded-lg px-4 py-2 font-bold cursor-pointer"
          >
            Clear completed
          </button>
        </div>
      )}
    </section>
  );
};

export default CompletedSection;