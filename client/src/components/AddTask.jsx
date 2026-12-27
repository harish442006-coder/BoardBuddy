import { useId, useState } from "react";

const AddTask = ({ onAdd }) => {
  const inputId = useId();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onAdd(title,description);
      setTitle("");
      setDescription("");
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.error || "Unable to add task");
    } finally {
      setSubmitting(false);
    }
  };

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="mt-3 w-full text-left text-sm font-medium py-2 px-1 rounded-lg hover:bg-lime/40 cursor-pointer"
      >
        + Add task
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3">
      <label htmlFor={inputId} className="sr-only">Task title</label>
      <input
        id={inputId}
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title"
        required
        className="w-full border-2 border-ink rounded-lg p-2.5 mb-2 bg-cream focus:outline-none focus:ring-4 focus:ring-lime"
      />
      <label htmlFor={`${inputId}-desc`} className="sr-only">Description</label>
        <textarea
        id={`${inputId}-desc`}
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className="w-full border-2 border-ink rounded-lg p-2.5 mb-2 bg-cream resize-y focus:outline-none focus:ring-4 focus:ring-lime"
        />
      {error && (
        <p className="mb-2 border-2 border-ink bg-pink rounded-lg px-3 py-2 text-sm font-medium">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 py-2 rounded-lg bg-lime border-2 border-ink font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? "Adding..." : "Add"}
        </button>
        <button
          type="button"
          onClick={() => {
            setShowForm(false);
            setTitle("");
            setError(null);
            setDescription("");
          }}
          className="px-3 py-2 rounded-lg border-2 border-ink cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default AddTask;