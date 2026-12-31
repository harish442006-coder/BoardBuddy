import Column from "./Column";
import AddColumn from "./AddColumn";
import CompletedSection from "./CompletedSection";

const BoardArea = ({ board, columns, tasks, loading, error ,onAddColumn,onRenameColumn,onDeleteColumn,onAddTask,onOpenTask,onToggleTask,onDeleteTask,onClearCompleted}) => {
  // Cases:  loading,no board , error, else board
  if (loading) {
    return (
      <main className="flex-1 min-w-0 overflow-auto p-4 md:p-8">
        <p className="text-muted text-lg">Loading...</p>
      </main>
    );
  }

  if (!board) {
    return (
      <main className="flex-1 min-w-0 overflow-auto p-4 md:p-8">
        <div className="h-full flex items-center justify-center">
          <p className="text-muted text-lg">Select or create a board</p>
        </div>
      </main>
    );
  }

  

  if (error) {
    return (
      <main className="flex-1 min-w-0 overflow-auto p-4 md:p-8">
        <p className="inline-block border-2 border-ink bg-pink rounded-lg px-4 py-2 font-medium">
          {error}
        </p>
      </main>
    );
  }
  const completedTasks = tasks.filter((t) => t.completed);

  return (
    <main className="flex-1 min-w-0 overflow-auto p-4 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <h1 className="text-4xl font-bold tracking-tight truncate min-w-0">{board.title}</h1>
        {columns.length > 0 && <AddColumn onAdd={onAddColumn} />}
      </div>

      {columns.length === 0 ? (
        <div className="border-2 border-dashed border-ink rounded-xl p-10 text-center max-w-md">
          <p className="text-lg font-bold mb-2">This board is empty</p>
          <p className="text-muted mb-5">Add your first column to get started.</p>
          <AddColumn onAdd={onAddColumn}/>
        </div>
      ) : (
        <div className="flex gap-5 items-start overflow-x-auto pb-4">
          {columns.map((column) => {
            const columnTasks = tasks.filter(
              (task) => task.column === column._id && !task.completed
            );
            
            return (
              <Column key={column._id} 
              column={column} 
              tasks={columnTasks.sort((a, b) => a.order - b.order)} 
              onRenameColumn={onRenameColumn} 
              onDeleteColumn={onDeleteColumn} 
              onAddTask={onAddTask} 
              onOpenTask={onOpenTask}
              onToggleTask={onToggleTask}
              />
              
            );
            
          })}
          
        </div>
      )}
      {completedTasks.length > 0 && (
      <CompletedSection
        tasks={completedTasks}
        onToggle={onToggleTask}
        onDelete={onDeleteTask}
        onClear={onClearCompleted}
        onOpen={onOpenTask}
      />
    )}
    </main>
  );
};

export default BoardArea;