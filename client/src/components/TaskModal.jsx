import { useEffect, useState } from "react";

const TaskModal = ({ task, columns, onClose, onSave, onMove, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [columnId, setColumnId] = useState(task.column);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const columnName = columns.find((c) => c._id === task.column)?.title;

  const cancelEdit = () => {
    setTitle(task.title);
    setDescription(task.description || "");
    setColumnId(task.column);
    setError(null);
    setEditing(false);
  };

  // Esc: edit mode mein edit se wapas, view mode mein modal band
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key !== "Escape") return;
      if (editing) cancelEdit();
      else onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    try {
      const changed = title !== task.title || description !== (task.description || "");
      if (changed) await onSave(task._id, { title, description });
      if (columnId !== task.column) await onMove(task._id, columnId);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || "Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await onDelete(task._id);
    } catch (err) {
      setError(err.response?.data?.error || "Could not delete task");
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-ink/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !editing) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-heading"
        className="w-full max-w-lg bg-cream border-2 border-ink rounded-xl p-6 max-h-[90vh] overflow-y-auto shadow-[6px_6px_0_#0e0e10]"
      >
        {editing ? (
          <form onSubmit={handleSave}>
            <h2 id="task-modal-heading" className="text-2xl font-bold mb-5">Edit task</h2>

            <label htmlFor="task-title" className="block font-bold text-sm mb-2">Title</label>
            <input
              id="task-title"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full border-2 border-ink rounded-lg p-3 mb-4 bg-white focus:outline-none focus:ring-4 focus:ring-lime"
            />

            <label htmlFor="task-desc" className="block font-bold text-sm mb-2">Description</label>
            <textarea
              id="task-desc"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details (optional)"
              className="w-full border-2 border-ink rounded-lg p-3 mb-4 bg-white resize-y focus:outline-none focus:ring-4 focus:ring-lime"
            />

            <label htmlFor="task-column" className="block font-bold text-sm mb-2">Column</label>
            <select
              id="task-column"
              value={columnId}
              onChange={(e) => setColumnId(e.target.value)}
              className="w-full border-2 border-ink rounded-lg p-3 mb-5 bg-white focus:outline-none focus:ring-4 focus:ring-lime"
            >
              {columns.map((c) => (
                <option key={c._id} value={c._id}>{c.title}</option>
              ))}
            </select>

            {error && (
              <p className="mb-4 border-2 border-ink bg-pink rounded-lg px-4 py-2 font-medium">{error}</p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-lime border-2 border-ink rounded-lg px-5 py-2.5 font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="border-2 border-ink rounded-lg px-5 py-2.5 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <p className="inline-block text-xs font-bold border-2 border-ink rounded-full px-3 py-1 mb-3 bg-white">
              {columnName}
            </p>
            <h2 id="task-modal-heading" className="text-2xl font-bold mb-4 wrap-break-word">
              {task.title}
            </h2>

            {task.description?.trim() ? (
              <p className="whitespace-pre-wrap wrap-break-word mb-6">{task.description}</p>
            ) : (
              <p className="text-muted italic mb-6">No description</p>
            )}

            {error && (
              <p className="mb-4 border-2 border-ink bg-pink rounded-lg px-4 py-2 font-medium">{error}</p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setEditing(true)}
                className="bg-lime border-2 border-ink rounded-lg px-5 py-2.5 font-bold cursor-pointer"
              >
                Edit
              </button>
              <button
                onClick={onClose}
                className="border-2 border-ink rounded-lg px-5 py-2.5 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handleDelete}
                className="ml-auto border-2 border-ink bg-pink rounded-lg px-5 py-2.5 font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskModal;