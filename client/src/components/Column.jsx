import { useState } from "react";
import TaskCard from "./TaskCard";
import AddTask from "./AddTask";
import { SortableContext,verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";

const Column = ({ column, tasks, isActiveDropColumn, onRenameColumn, onDeleteColumn,onAddTask,onOpenTask ,onToggleTask}) => {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editError, setEditError] = useState(null);

  const { setNodeRef, isOver } = useDroppable({ id: column._id });

  const startEdit = () => {
    setEditing(true);
    setEditTitle(column.title);
    setEditError(null);
  };

  const handleRename = async (e) => {
    e.preventDefault();
    setEditError(null);
    try {
      await onRenameColumn(column._id, editTitle);
      setEditing(false);
    } catch (err) {
      setEditError(err.response?.data?.error || "Could not rename column");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${column.title}"? Its tasks will be deleted too.`)) return;
    try {
      await onDeleteColumn(column._id);
    } catch (err) {
      alert(err.response?.data?.error || "Could not delete column");
    }
  };

  return (
    <section className="w-72 shrink-0 bg-white border-2 border-ink rounded-xl p-4">
      {editing ? (
        <form onSubmit={handleRename} className="mb-3">
          <label htmlFor={`rename-col-${column._id}`} className="sr-only">Column title</label>
          <input
            id={`rename-col-${column._id}`}
            autoFocus
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
            className="w-full border-2 border-ink rounded-lg p-2.5 mb-2 bg-cream focus:outline-none focus:ring-4 focus:ring-lime"
          />
          {editError && (
            <p className="mb-2 border-2 border-ink bg-pink rounded-lg px-3 py-2 text-sm font-medium">
              {editError}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-lime border-2 border-ink font-bold cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-3 py-2 rounded-lg border-2 border-ink cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex items-start justify-between gap-2 mb-3">
          <h2 className="font-bold text-lg truncate min-w-0">{column.title}</h2>
          <div className="flex gap-3 text-sm shrink-0 pt-1">
            <button onClick={startEdit} className="underline cursor-pointer">Rename</button>
            <button onClick={handleDelete} className="underline text-[#c2255c] cursor-pointer">Delete</button>
          </div>
        </div>
      )}

      <div
        ref={setNodeRef}
        className={`min-h-12 rounded-xl transition-all duration-200 ${
          isOver || isActiveDropColumn
            ? "bg-lime/25 ring-2 ring-inset ring-lime shadow-[0_0_0_4px_rgba(198,255,61,0.12)]"
            : ""
        }`}
      >
        <SortableContext
          items={tasks.map((t) => t._id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.length === 0 ? (
            <p className="text-sm text-muted p-2">No tasks</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onOpen={onOpenTask}
                  onToggle={onToggleTask}
                />
              ))}
            </div>
          )}
        </SortableContext>
      </div>

      <AddTask onAdd={(title,description) => onAddTask(column._id, title,description)} />

    </section>
  );
};

export default Column;