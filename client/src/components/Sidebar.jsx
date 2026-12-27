import { useState } from "react";


const Sidebar = ({ user, onLogout, open ,boards, loading, error, selectedBoardId, onSelect,onCreateBoard,onRenameBoard,onDeleteBoard}) => {

   const [showForm,setShowForm]=useState(false);
   const [newTitle,setNewTitle]=useState("");
   const [formError,setFormError]=useState(null);
   const [creating,setCreating]=useState(false);

   const [editingId,setEditingId]=useState(null);
   const [editTitle,setEditTitle]=useState("");
   const [editError,setEditError]=useState(null); 

   const handleCreate=async (e)=>{
        e.preventDefault();
        setFormError(null);
        setCreating(true);
        try {
            await onCreateBoard(newTitle);
            setNewTitle("");
            setShowForm(false);
        } catch (err) {
             setFormError(err.response?.data?.error || "Could not create board");
        }finally{
            setCreating(false);
        }
   }

   const startEdit= (board)=>{
        setEditingId(board._id);
        setEditTitle(board.title);
        setEditError(null);
   }

   const handleRename=async (e,id)=>{
        e.preventDefault();
        setEditError(null);
        try {
            await onRenameBoard(id,editTitle);
            setEditingId(null);
        } catch (err) {
            setEditError(err.response?.data?.error || "Could not rename board");
        }
   }

   const handleDelete= async (board)=>{
        if(!window.confirm(`Delete "${board.title}"? Its columns and tasks will be deleted too.`)) return;
        try {
            await onDeleteBoard(board._id);
        } catch (err) {
            alert(err.response?.data?.error || "Could not delete board");
        }
   }

  return (
    <aside className={`fixed inset-y-0 left-0 z-30 w-64 shrink-0 bg-ink text-cream p-5 flex flex-col h-screen transition-transform md:static md:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}>
      <div className="flex items-center gap-2.5 font-bold text-xl mb-9">
        <div className="w-9 h-9 bg-lime text-ink rounded-lg flex items-center justify-center">B</div>
        BoardBuddy
      </div>

      <p className="text-xs tracking-[2px] text-[#b9b5a8] mb-3">BOARDS</p>

      <div className="flex-1 overflow-y-auto">
         {loading ? (
            <p className="text-sm text-[#b9b5a8]">Loading...</p>
        ) : error ? (
            <p className="text-sm text-pink">{error}</p>
        ) : boards.length === 0 ? (
            <p className="text-sm text-[#b9b5a8]">No boards yet</p>
        ) : (


            boards.map((board) => (
                <div key={board._id} className="mb-2">
                    {editingId === board._id ? (
                    <form onSubmit={(e) => handleRename(e, board._id)}>
                        <label htmlFor={`rename-${board._id}`} className="sr-only">Board title</label>
                        <input
                        id={`rename-${board._id}`}
                        autoFocus
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                        className="w-full rounded-lg p-3 mb-2 bg-cream text-ink focus:outline-none focus:ring-4 focus:ring-lime"
                        />
                        {editError && <p className="text-sm text-pink mb-2">{editError}</p>}
                        <div className="flex gap-2">
                        <button type="submit" className="flex-1 py-2 rounded-lg bg-lime text-ink font-bold cursor-pointer">Save</button>
                        <button type="button" onClick={() => setEditingId(null)} className="px-3 py-2 rounded-lg border-2 border-cream text-cream cursor-pointer">Cancel</button>
                        </div>
                    </form>
                    ) : (
                    <>
                        <button
                        onClick={() => onSelect(board._id)}
                        className={`w-full text-left px-3.5 py-3 rounded-lg cursor-pointer truncate ${
                            board._id === selectedBoardId ? "bg-lime text-ink font-bold" : "text-cream hover:bg-white/10"
                        }`}
                        >
                        {board.title}
                        </button>
                        {board._id === selectedBoardId && (
                        <div className="flex gap-3 px-3.5 pt-1 text-sm">
                            <button onClick={() => startEdit(board)} className="text-lime underline cursor-pointer">Rename</button>
                            <button onClick={() => handleDelete(board)} className="text-pink underline cursor-pointer">Delete</button>
                        </div>
                        )}
                    </>
                    )}
                </div>
                ))
        )}
      </div>



      {showForm ? (
        <form onSubmit={handleCreate} className="mb-5">
            <label htmlFor="boardTitle" className="sr-only">Board title</label>
            <input
            id="boardTitle"
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Board name"
            required
            className="w-full rounded-lg p-3 mb-2 bg-cream text-ink focus:outline-none focus:ring-4 focus:ring-lime"
            />
            {formError && <p className="text-sm text-pink mb-2">{formError}</p>}
            <div className="flex gap-2">
            <button
                type="submit"
                disabled={creating}
                className="flex-1 py-2 rounded-lg bg-lime text-ink font-bold cursor-pointer disabled:opacity-60"
            >
                {creating ? "Creating..." : "Create"}
            </button>
            <button
                type="button"
                onClick={() => { setShowForm(false); setNewTitle(""); setFormError(null); }}
                className="px-3 py-2 rounded-lg border-2 border-cream text-cream cursor-pointer"
            >
                Cancel
            </button>
            </div>
        </form>
        ) : (
        <button
            onClick={() => setShowForm(true)}
            className="mb-5 py-3 rounded-lg border-2 border-dashed border-lime text-lime cursor-pointer hover:bg-lime hover:text-ink transition"
        >
            + New board
        </button>
        )}



      <div className="flex items-center justify-between text-sm">
        <span className="truncate">{user?.name}</span>
        <button
          onClick={onLogout}
          className="px-3 py-2 rounded-lg border-2 border-cream text-cream cursor-pointer hover:bg-cream hover:text-ink transition"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;