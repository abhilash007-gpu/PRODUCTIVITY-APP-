import React, { useRef, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import {
  formatColumnDate,
  formatDurationBadge,
} from '../utils/dateUtils';
import { TaskCard } from './TaskCard';

interface DayColumnProps {
  dateKey: string;
  fullWidth?: boolean;
}

export const DayColumn: React.FC<DayColumnProps> = ({
  dateKey,
  fullWidth = false,
}) => {
  const {
    todayKey,
    tasks,
    addTask,
    moveTask,
    focusToday,
    setFocusToday,
    filterLabelId,
    filterStatus,
    searchQuery,
    activeTimer,
  } = usePlanner();

  const [draft, setDraft] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isToday = dateKey === todayKey;
  const { weekday, monthDay } = formatColumnDate(dateKey);

  const dayTasks = tasks
    .filter((t) => t.date === dateKey)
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

  const totalEstMinutes = dayTasks.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );
  const totalActualMinutes = Math.floor(
    dayTasks.reduce(
      (sum, t) =>
        sum +
        t.actualSeconds +
        (activeTimer?.taskId === t.id ? activeTimer.elapsedSeconds : 0),
      0
    ) / 60
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addTask(draft, dateKey);
    setDraft('');
  };

  return (
    <section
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
          moveTask(taskId, dateKey);
        }
      }}
      className={`flex flex-col gap-2.5 rounded-xl p-1 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        fullWidth ? 'w-full max-w-xl mx-auto' : 'w-[280px] shrink-0'
      } ${isDragOver ? 'ring-1 ring-[#8B5CF6] bg-[#8B5CF6]/5' : ''}`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[17px] font-bold text-[#111827] dark:text-[#F3F4F6]">
            {weekday}{' '}
            <span className="font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
              {monthDay}
            </span>
          </h2>
          {isToday && (
            <span className="text-xs font-semibold text-[#8B5CF6]">Today</span>
          )}
        </div>

        {isToday && (
          <button
            type="button"
            onClick={() => setFocusToday((v) => !v)}
            title="Toggle Today-only focus (Shift+F)"
            className={`text-xs font-medium px-2 py-0.5 rounded-md transition-all duration-350 active:scale-95 cursor-pointer ${
              focusToday
                ? 'bg-[#8B5CF6] text-white'
                : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
            }`}
          >
            Focus
          </button>
        )}
      </div>

      {/* Add a task Row + Actual/Estimated Summary */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] focus-within:border-[#8B5CF6] transition-colors duration-350"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            type="button"
            aria-label="Add a task"
            onClick={() => {
              if (draft.trim()) {
                addTask(draft, dateKey);
                setDraft('');
              } else {
                inputRef.current?.focus();
              }
            }}
            className="text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#8B5CF6] shrink-0 cursor-pointer flex items-center justify-center transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a task"
            className="w-full bg-transparent border-0 p-0 text-xs text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#6B7280] dark:placeholder:text-[#9CA3AF] focus:outline-none focus:ring-0"
          />
        </div>
        {(isToday || totalEstMinutes > 0 || totalActualMinutes > 0) && (
          <span className="px-2 py-0.5 rounded-md bg-[#F3F4F6] dark:bg-[#262626] font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums shrink-0">
            {formatDurationBadge(totalActualMinutes)} /{' '}
            {formatDurationBadge(totalEstMinutes)}
          </span>
        )}
      </form>

      {/* Task Stack */}
      <div className="flex flex-col gap-2">
        {dayTasks.map((task, idx) => (
          <div
            key={task.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.stopPropagation();
              const draggedId = e.dataTransfer.getData('text/task-id');
              if (draggedId && draggedId !== task.id) {
                moveTask(draggedId, dateKey, idx);
              }
            }}
          >
            <TaskCard task={task} />
          </div>
        ))}
      </div>
    </section>
  );
};
