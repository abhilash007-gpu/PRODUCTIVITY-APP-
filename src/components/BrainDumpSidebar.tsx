import React, { useState } from 'react';
import { Brain, ChevronsUpDown, PlusCircle } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { TaskCard } from './TaskCard';

export const BrainDumpSidebar: React.FC = () => {
  const {
    tasks,
    lists,
    activeListId,
    setActiveListId,
    settings,
    addTask,
    moveTask,
    filterLabelId,
    filterStatus,
    searchQuery,
  } = usePlanner();

  const [draft, setDraft] = useState('');
  const [listDropdownOpen, setListDropdownOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const activeList = lists.find((l) => l.id === activeListId) ?? lists[0];

  const listTasks = tasks
    .filter((t) => t.date === null && t.listId === activeList.id)
    .filter((t) => {
      if (
        searchQuery.trim() &&
        !t.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      if (filterLabelId && t.labelId !== filterLabelId) return false;
      if (filterStatus === 'open' && t.completed) return false;
      if (filterStatus === 'completed' && !t.completed) return false;
      return true;
    })
    .sort((a, b) => a.order - b.order);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addTask(draft, null, activeList.id);
    setDraft('');
  };

  return (
    <aside
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const taskId = e.dataTransfer.getData('text/task-id');
        if (taskId) {
          moveTask(taskId, null, undefined, activeList.id);
        }
      }}
      className={`w-full md:w-64 lg:w-72 flex-1 md:flex-none min-h-0 shrink-0 md:border-r border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] p-3.5 flex flex-col gap-3 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isDragOver ? 'ring-1 ring-inset ring-[#8B5CF6] bg-[#8B5CF6]/5' : ''
      }`}
    >
      {/* Header with Brain icon, title, and list selector */}
      <div className="relative flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={() =>
            settings.sidebarMode === 'all' &&
            setListDropdownOpen((v) => !v)
          }
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] hover:opacity-85 cursor-pointer"
        >
          <Brain className="w-4 h-4 text-[#F472B6]" />
          <span>{activeList.name}</span>
          <ChevronsUpDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#9CA3AF]" />
        </button>

        {listDropdownOpen && (
          <div className="absolute left-0 top-7 z-30 w-44 rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] py-1 shadow-xl animate-popover-in">
            {lists.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setActiveListId(l.id);
                  setListDropdownOpen(false);
                }}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-[#F3F4F6] dark:hover:bg-[#262626] cursor-pointer ${
                  l.id === activeList.id
                    ? 'text-[#7C3AED] dark:text-[#A78BFA] font-semibold'
                    : 'text-[#111827] dark:text-[#F3F4F6]'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Inline + Add a task input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] focus-within:border-[#8B5CF6] transition-colors duration-350"
      >
        <PlusCircle className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF] shrink-0" />
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a task"
          className="w-full bg-transparent border-0 p-0 text-xs text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#6B7280] dark:placeholder:text-[#9CA3AF] focus:outline-none focus:ring-0"
        />
      </form>

      {/* Unscheduled Task Cards */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-0.5">
        {listTasks.map((task) => (
          <TaskCard key={task.id} task={task} isBrainDump />
        ))}
        {listTasks.length === 0 && (
          <div className="py-8 text-center text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Drop or add unscheduled tasks here
          </div>
        )}
      </div>
    </aside>
  );
};
