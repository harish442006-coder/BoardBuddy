import { useState } from "react"

const AddColumn = ({onAdd}) => {
    const [showForm,setShowForm]=useState(false);
    const [title,setTitle]=useState("");
    const [error,setError]=useState(null);
    const [submitting,setSubmitting]=useState(false);

    const handleSubmit=async (e)=>{
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await onAdd(title);
            setTitle("");
            setShowForm(false);
        } catch (err) {
            setError(err.response?.data?.error || "Unable to add column");
        }finally{
            setSubmitting(false);
        }
    }

    return (
        <div>
            {showForm ? (
            <form onSubmit={handleSubmit} className="flex flex-wrap items-start gap-2">
                <div>
                <label htmlFor="columnTitle" className="sr-only">Column title</label>
                <input
                    id="columnTitle"
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Column name"
                    required
                    className="w-48 border-2 border-ink rounded-lg p-3 bg-white focus:outline-none focus:ring-4 focus:ring-lime"
                />
                {error && (
                    <p className="mt-2 border-2 border-ink bg-pink rounded-lg px-3 py-2 text-sm font-medium max-w-48">
                    {error}
                    </p>
                )}
                </div>
                <button
                type="submit"
                disabled={submitting}
                className="px-4 py-3 rounded-lg bg-lime border-2 border-ink font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                {submitting ? "Adding..." : "Add"}
                </button>
                <button
                type="button"
                onClick={() => {
                    setShowForm(false);
                    setTitle("");
                    setError(null);
                }}
                className="px-4 py-3 rounded-lg border-2 border-ink cursor-pointer"
                >
                Cancel
                </button>
            </form>
            ) : (
            <button
                onClick={() => setShowForm(true)}
                className="bg-lime border-2 border-ink rounded-lg px-5 py-3 font-bold shadow-[4px_4px_0_#0e0e10] cursor-pointer hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#0e0e10] transition"
            >
                + Add column
            </button>
            )}
        </div>
    )
}

export default AddColumn
