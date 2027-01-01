import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import BoardArea from "../components/BoardArea";
import api from "../api/axios";
import TaskModal from "../components/TaskModal";
import { useNavigate, useParams } from "react-router-dom";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);


  const { boardId } = useParams();
  const navigate = useNavigate();
  const selectedBoardId = boardId ?? null;

  // for boards 
  const [boards,setBoards]=useState([]);
  const [boardsLoading,setBoardsLoading]=useState(true);
  const [boardsError,setBoardsError]=useState(null);

  //for single board to be displayed
  const [columns,setColumns]=useState([]);
  const [tasks,setTasks]=useState([]);
  const [boardLoading,setBoardLoading]=useState(false);
  const [boardError,setBoardError]=useState(null);

 //for tasks
 const [selectedTaskId,setSelectedTaskId]=useState(null);
 const selectedTask = tasks.find((t) => t._id === selectedTaskId);

//fetching boards
  useEffect(()=>{
    const fetchBoards = async () => {
        try {
        const res = await api.get("/boards");
        setBoards(res.data.board);
        } catch (err) {
        setBoardsError(err.response?.data?.error || "Could not load boards");
        } finally {
        setBoardsLoading(false);
        
        }
    };
    fetchBoards();
  
  },[])
 
  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

//for selected board
useEffect(()=>{
  if(!selectedBoardId){
    setColumns([]);
    setTasks([]);
    setBoardLoading(false)
    return
  }

  setBoardLoading(true);
  setColumns([]);
  setTasks([]);
  setBoardError(null);

  let ignore=false;
  const fetchAllData=async ()=>{
    try {
      const [resCols,resTasks]=await Promise.all([
      api.get(`/boards/${selectedBoardId}/columns`),
      api.get(`/boards/${selectedBoardId}/tasks`)
      ])
      if(ignore) return;
      setColumns(resCols.data.columns);
      setTasks(resTasks.data.tasks);
    } catch (err) {
      if(ignore) return;
      setBoardError(err.response?.data?.error || "Could not load Data");
    }finally{
      if(ignore) return;
      setBoardLoading(false);
    }
  }
  
  fetchAllData();
  return ()=>{
    ignore=true;
  }
},[selectedBoardId])

useEffect(() => {
  if (!boardsLoading && boardId && !boards.some((b) => b._id === boardId)) {
    navigate("/", { replace: true });
  }
}, [boardsLoading, boardId, boards, navigate]);


  const handleCreateBoard = async (title)=>{
    const res=await api.post("/boards",{title});
    const newBoard=res.data.info;
    setBoards([newBoard,...boards]);
    navigate(`/boards/${newBoard._id}`);
    setSidebarOpen(false);
  }

  const handleRenameBoard=async (id,title)=>{
    await api.put(`/boards/${id}`,{title});
    setBoards((prev)=>prev.map((b)=>(b._id===id ? {...b,title}:b)));
  }

  const handleDeleteBoard=async (id)=>{
    await api.delete(`/boards/${id}`);
    setBoards((prev)=>prev.filter((b)=> b._id !== id ));
    if(selectedBoardId === id) navigate("/");
  }
  
  const handleSelectBoard=(id)=>{
    navigate(`/boards/${id}`)
    setSidebarOpen(false);
  }
 
  const handleAddColumn=async (title)=>{
    const res=await api.post(`/boards/${selectedBoardId}/columns`,{title});
    setColumns([res.data.info,...columns]);
  }

 const handleRenameColumn=async (columnId,title)=>{
    const res=await api.put(`/boards/${selectedBoardId}/columns/${columnId}`,{title});
    if(res.data?.success){
      setColumns((prev)=>prev.map((c)=>(c._id === columnId ? {...c,title}:c)
      ));
    }
 }

 const handleDeleteColumn=async (columnId)=>{
    const res=await api.delete(`/boards/${selectedBoardId}/columns/${columnId}`);
    if(res.data?.success){
      setColumns((prev)=> prev.filter((c)=>c._id !== columnId));
      setTasks((prev)=>prev.filter(t=> t.column !== columnId));
    }
 }

 const handleAddTask=async (columnId,title,description)=>{
    const res=await api.post(`/boards/${selectedBoardId}/tasks`,{title,columnId,description});
    if(res.data?.success) setTasks((prev)=> [...prev,res.data.task]);
 }


 const handleEditTask=async (taskId,{title,description})=>{
    const res=await api.put(`/boards/${selectedBoardId}/tasks/${taskId}`,{title,description})
    setTasks((prev)=> prev.map((task)=> task._id=== taskId ? res.data.taskModified:task))
 }

 const handleMoveTask=async (taskId,columnId)=>{
    const res=await api.put(`/boards/${selectedBoardId}/tasks/${taskId}/move`,{columnId});
    setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data.taskMoved : t)));
 }

 const handleDeleteTask=async (taskId)=>{
    const res=await api.delete(`/boards/${selectedBoardId}/tasks/${taskId}`);
    if(res.data?.success) setTasks((prev)=> prev.filter(t=> t._id!== taskId));
    setSelectedTaskId(null);
 }

 const handleToggleComplete=async (taskId,completed)=>{
    const res=await api.put(`/boards/${selectedBoardId}/tasks/${taskId}/complete`,{completed});
    if(res.data?.success) setTasks((prev)=>prev.map(t=> t._id===taskId?res.data.taskCompleted:t));
 }

 const handleClearCompleted = async () => {
  await api.delete(`/boards/${selectedBoardId}/tasks/completed`);
  setTasks((prev) => prev.filter((t) => !t.completed));
 };

 const handleDropTask = async (taskId, columnId, orderedIds) => {
    const previous = tasks; // for rollback 

    // first change on screen (optimistic)
    setTasks((prev) =>
      prev.map((t) => {
        const index = orderedIds.indexOf(t._id);
        return index === -1 ? t : { ...t, column: columnId, order: index };
      })
    );

    try {
      await api.put(`/boards/${selectedBoardId}/tasks/${taskId}/move`, {
        columnId,
        orderedIds,
      });
    } catch (err) {
      setTasks(previous);
      alert(err.response?.data?.error || "Could not move task");
    }
  };
 

 //waiting flag to remove board flicker while loading
 const waitingForBoard = boardId && boardsLoading;

  return (
    <div className="flex bg-cream text-ink">
      <Sidebar user={user} onLogout={handleLogout} open={sidebarOpen} boards={boards} selectedBoardId={selectedBoardId}
       loading={boardsLoading}
       error={boardsError}
       onSelect={handleSelectBoard}
       onCreateBoard={handleCreateBoard}
       onRenameBoard={handleRenameBoard}
       onDeleteBoard={handleDeleteBoard}
      />
      {/* for blur effect  */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-ink/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col h-screen">
        {/* Menu bar: for mobile devices */}
        <header className="md:hidden flex items-center gap-3 p-4 border-b-2 border-ink">
          <button
            aria-label="Open menu"
            onClick={() => setSidebarOpen(true)}
            className="w-10 h-10 border-2 border-ink rounded-lg bg-lime font-bold cursor-pointer"
          >
            ☰
          </button>
          <span className="font-bold text-lg">BoardBuddy</span>
        </header>

        <BoardArea
          board={boards.find((board)=> board._id===selectedBoardId)}
          columns={columns}
          tasks={tasks}
          loading={boardLoading || waitingForBoard}
          error={boardError}
          onAddColumn={handleAddColumn}
          onRenameColumn={handleRenameColumn}
          onDeleteColumn={handleDeleteColumn}
          onAddTask={handleAddTask}
          onOpenTask={setSelectedTaskId}
          onToggleTask={handleToggleComplete}
          onDeleteTask={handleDeleteTask}
          onClearCompleted={handleClearCompleted}
          onDropTask={handleDropTask}
        />
        {selectedTask && (
          <TaskModal
            key={selectedTask._id}
            task={selectedTask}
            columns={columns}
            onClose={() => setSelectedTaskId(null)}
            onSave={handleEditTask}
            onMove={handleMoveTask}
            onDelete={handleDeleteTask}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard