import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import Column from "./Column";
import AddColumn from "./AddColumn";
import CompletedSection from "./CompletedSection";

const BoardArea = ({
  board,
  columns,
  tasks,
  loading,
  error,
  onAddColumn,
  onRenameColumn,
  onDeleteColumn,
  onAddTask,
  onOpenTask,
  onToggleTask,
  onDeleteTask,
  onClearCompleted,
  onDropTask,
}) => {
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [overColumnId, setOverColumnId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 3 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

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

  
  const visibleTasksOf = (columnId) =>
    tasks
      .filter((t) => t.column === columnId && !t.completed)
      .sort((a, b) => a.order - b.order);

  const completedTasks = tasks.filter((t) => t.completed);
  const activeTask = tasks.find((t) => t._id === activeTaskId);

  const handleDragStart = ({ active }) => {
    setActiveTaskId(active.id);
    setOverColumnId(null);
  };

  const handleDragOver = ({ over }) => {
    if (!over) return;

    let targetColumnId;
    if (columns.some((c) => c._id === over.id)) {
      targetColumnId = over.id;
    } else {
      const overTask = tasks.find((t) => t._id === over.id);
      if (!overTask) return;
      targetColumnId = overTask.column;
    }
    setOverColumnId(targetColumnId);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveTaskId(null);
    setOverColumnId(null);
    if (!over) return;

    const movedTask = tasks.find((t) => t._id === active.id);
    if (!movedTask) return;

    let targetColumnId;
    let overTaskId = null;
    if (columns.some((c) => c._id === over.id)) {
      targetColumnId = over.id;
    } else {
      const overTask = tasks.find((t) => t._id === over.id);
      if (!overTask) return;
      targetColumnId = overTask.column;
      overTaskId = overTask._id;
    }

    const sameColumn = movedTask.column === targetColumnId;
    const currentList = visibleTasksOf(targetColumnId).map((t) => t._id);
    let orderedIds;

    if (sameColumn && overTaskId) {
      const oldIndex = currentList.indexOf(movedTask._id);
      const newIndex = currentList.indexOf(overTaskId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
      orderedIds = arrayMove(currentList, oldIndex, newIndex);
    } else if (sameColumn) {
      return;
    } else {
      const withoutMoved = currentList.filter((id) => id !== movedTask._id);
      let insertAt = withoutMoved.length;
      if (overTaskId) {
        const overIndex = withoutMoved.indexOf(overTaskId);
        if (overIndex !== -1) insertAt = overIndex;
      }
      orderedIds = [
        ...withoutMoved.slice(0, insertAt),
        movedTask._id,
        ...withoutMoved.slice(insertAt),
      ];
    }

    onDropTask(movedTask._id, targetColumnId, orderedIds);
  };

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
          <div className="flex justify-center">
            <AddColumn onAdd={onAddColumn} />
          </div>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => {
            setActiveTaskId(null);
            setOverColumnId(null);
          }}
        >
          <div className="flex gap-5 items-start overflow-x-auto pb-4">
            {columns.map((column) => (
              <Column
                key={column._id}
                column={column}
                tasks={visibleTasksOf(column._id)}
                isActiveDropColumn={overColumnId === column._id}
                onRenameColumn={onRenameColumn}
                onDeleteColumn={onDeleteColumn}
                onAddTask={onAddTask}
                onOpenTask={onOpenTask}
                onToggleTask={onToggleTask}
              />
            ))}
          </div>

          <DragOverlay
            dropAnimation={{
              duration: 180,
              easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            }}
          >
            {activeTask ? (
              <div className="w-64 rotate-2 border-2 border-ink rounded-xl p-3 bg-lime shadow-[8px_8px_0_rgba(14,14,16,0.18)] cursor-grabbing wrap-break-word">
                <div className="font-bold">{activeTask.title}</div>
                {activeTask.description?.trim() && (
                  <p className="mt-1 text-sm text-muted line-clamp-2">{activeTask.description}</p>
                )}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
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