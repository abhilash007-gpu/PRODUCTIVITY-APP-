import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Check, ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { TimeboxBlock } from '../types/planner';
import {
  formatColumnDate,
  formatHourHeader,
  formatMinutesTo12Hour,
} from '../utils/dateUtils';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 56; // px per hour

export const TimeboxPanel: React.FC = () => {
  const {
    todayKey,
    selectedTimeboxDate,
    setSelectedTimeboxDate,
    shiftTimeboxDay,
    tasks,
    labels,
    timeboxes,
    addTimeboxBlock,
    updateTimeboxBlock,
    deleteTimeboxBlock,
    setSelectedTaskId,
  } = usePlanner();

  const scrollRef = useRef<HTMLDivElement>(null);
  const [nowMinutes, setNowMinutes] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });
  const [resizingId, setResizingId] = useState<string | null>(null);
  const [quickSlotMinutes, setQuickSlotMinutes] = useState<number | null>(null);
  const [quickTitle, setQuickTitle] = useState('');

  // Scroll to ~6AM on mount
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 6 * HOUR_HEIGHT - 20;
    }
  }, []);

  // Update live red current-time line every 30s
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const { weekday, dayNumber } = formatColumnDate(selectedTimeboxDate);
  const dayBlocks = timeboxes.filter((b) => b.date === selectedTimeboxDate);
  const allDayBlocks = dayBlocks.filter((b) => b.startMinutes === -1);
  const timedBlocks = dayBlocks.filter((b) => b.startMinutes >= 0);

  const schedulableTasks = tasks
    .filter((t) => !t.completed && (t.date === selectedTimeboxDate || t.date === null))
    .slice(0, 6);

  const snapTo15 = (mins: number) =>
    Math.max(0, Math.min(1425, Math.round(mins / 15) * 15));

  const handleGridDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const rawMins = (y / HOUR_HEIGHT) * 60;
    const snapped = snapTo15(rawMins);

    const existingBlockId = e.dataTransfer.getData('text/timebox-id');
    if (existingBlockId) {
      updateTimeboxBlock(existingBlockId, {
        date: selectedTimeboxDate,
        startMinutes: snapped,
      });
      return;
    }

    const taskId = e.dataTransfer.getData('text/task-id');
    if (taskId) {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      const lbl = labels.find((l) => l.id === task.labelId);
      addTimeboxBlock({
        taskId: task.id,
        title: task.title,
        date: selectedTimeboxDate,
        startMinutes: snapped,
        durationMinutes: task.estimatedMinutes > 0 ? task.estimatedMinutes : 30,
        color: lbl?.color ?? '#8B5CF6',
        completed: task.completed,
      });
    }
  };

  const handleAllDayDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const existingBlockId = e.dataTransfer.getData('text/timebox-id');
    if (existingBlockId) {
      updateTimeboxBlock(existingBlockId, {
        date: selectedTimeboxDate,
        startMinutes: -1,
      });
      return;
    }
    const taskId = e.dataTransfer.getData('text/task-id');
    if (taskId) {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;
      const lbl = labels.find((l) => l.id === task.labelId);
      addTimeboxBlock({
        taskId: task.id,
        title: task.title,
        date: selectedTimeboxDate,
        startMinutes: -1,
        durationMinutes: task.estimatedMinutes || 30,
        color: lbl?.color ?? '#8B5CF6',
        completed: task.completed,
      });
    }
  };

  const handleStartResize = (
    e: React.MouseEvent,
    block: TimeboxBlock
  ) => {
    e.stopPropagation();
    e.preventDefault();
    setResizingId(block.id);
    const startY = e.clientY;
    const initialDur = block.durationMinutes;

    const onMove = (ev: MouseEvent) => {
      const deltaY = ev.clientY - startY;
      const deltaMins = Math.round(((deltaY / HOUR_HEIGHT) * 60) / 15) * 15;
      const nextDur = Math.max(15, Math.min(480, initialDur + deltaMins));
      updateTimeboxBlock(block.id, { durationMinutes: nextDur });
    };

    const onUp = () => {
      setResizingId(null);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleCreateQuickBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickSlotMinutes === null || !quickTitle.trim()) return;
    addTimeboxBlock({
      taskId: null,
      title: quickTitle.trim(),
      date: selectedTimeboxDate,
      startMinutes: quickSlotMinutes,
      durationMinutes: 30,
      color: '#8B5CF6',
    });
    setQuickSlotMinutes(null);
    setQuickTitle('');
  };

  const isSelectedToday = selectedTimeboxDate === todayKey;

  return (
    <aside className="w-full md:w-72 lg:w-80 flex-1 md:flex-none min-h-0 shrink-0 md:border-l border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] flex flex-col">
      {/* Active Day Subheader (with touch day arrows on < lg) */}
      <div className="py-2 px-3 border-b border-[#E5E7EB] dark:border-[#2A2A2A] flex items-center justify-between lg:justify-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => shiftTimeboxDay(-1)}
          aria-label="Previous day"
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
            {weekday}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md text-xs font-semibold tabular-nums ${
              isSelectedToday
                ? 'bg-[#8B5CF6] text-white'
                : 'bg-[#F3F4F6] dark:bg-[#262626] text-[#111827] dark:text-[#F3F4F6]'
            }`}
          >
            {dayNumber}
          </span>
          {!isSelectedToday && (
            <button
              type="button"
              onClick={() => setSelectedTimeboxDate(todayKey)}
              className="lg:hidden ml-1 text-[11px] text-[#7C3AED] dark:text-[#A78BFA] font-medium"
            >
              Today
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => shiftTimeboxDay(1)}
          aria-label="Next day"
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* All Day Drop Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleAllDayDrop}
        onClick={() => setQuickSlotMinutes(-1)}
        className="px-3 py-2 border-b border-[#E5E7EB] dark:border-[#2A2A2A] flex items-start gap-2 shrink-0 min-h-[40px] cursor-pointer hover:bg-[#F9FAFB] dark:hover:bg-[#1E1E1E]/60"
      >
        <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] w-10 shrink-0 pt-0.5">
          All Day
        </span>
        <div className="flex-1 flex flex-wrap gap-1">
          {allDayBlocks.map((b) => (
            <div
              key={b.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/timebox-id', b.id)}
              onClick={(e) => {
                e.stopPropagation();
                if (b.taskId) setSelectedTaskId(b.taskId);
              }}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium text-white"
              style={{ backgroundColor: b.color }}
            >
              <span className="truncate max-w-[140px]">{b.title}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTimeboxBlock(b.id);
                }}
                aria-label="Remove all day block"
                className="opacity-80 hover:opacity-100"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Inline Block Creator + Tap-to-Schedule Tasks */}
      {quickSlotMinutes !== null && (
        <form
          onSubmit={handleCreateQuickBlock}
          className="p-3 border-b border-[#E5E7EB] dark:border-[#2A2A2A] bg-[#FAFAFA] dark:bg-[#1E1E1E] flex flex-col gap-2 shrink-0 animate-popover-in"
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
              {quickSlotMinutes === -1
                ? 'Add All Day block'
                : `Schedule at ${formatMinutesTo12Hour(quickSlotMinutes)}`}
            </span>
            <button
              type="button"
              onClick={() => setQuickSlotMinutes(null)}
              className="text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              autoFocus
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Timebox title..."
              className="flex-1 rounded-lg bg-white dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-medium text-white cursor-pointer"
            >
              Add
            </button>
          </div>
          {schedulableTasks.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {schedulableTasks.map((t) => {
                const lbl = labels.find((l) => l.id === t.labelId);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      addTimeboxBlock({
                        taskId: t.id,
                        title: t.title,
                        date: selectedTimeboxDate,
                        startMinutes: quickSlotMinutes,
                        durationMinutes: t.estimatedMinutes > 0 ? t.estimatedMinutes : 30,
                        color: lbl?.color ?? '#8B5CF6',
                        completed: t.completed,
                      });
                      setQuickSlotMinutes(null);
                      setQuickTitle('');
                    }}
                    className="px-2 py-1 rounded-md bg-white dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] text-[11px] text-[#111827] dark:text-[#F3F4F6] hover:border-[#8B5CF6] truncate max-w-[140px] cursor-pointer"
                  >
                    + {t.title}
                  </button>
                );
              })}
            </div>
          )}
        </form>
      )}

      {/* 24-Hour Timeline Grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto relative">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleGridDrop}
          className="relative"
          style={{ height: `${24 * HOUR_HEIGHT}px` }}
        >
          {HOURS.map((hour) => (
            <div
              key={hour}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const half = e.clientY - rect.top > HOUR_HEIGHT / 2 ? 30 : 0;
                setQuickSlotMinutes(hour * 60 + half);
              }}
              className="border-b border-[#E5E7EB]/80 dark:border-[#2A2A2A]/80 px-2.5 flex items-start cursor-pointer hover:bg-[#F3F4F6]/50 dark:hover:bg-[#1E1E1E]/40"
              style={{ height: `${HOUR_HEIGHT}px` }}
            >
              <span className="font-mono text-[10px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums -mt-1.5 bg-white dark:bg-[#161616] pr-1.5">
                {formatHourHeader(hour)}
              </span>
            </div>
          ))}

          {/* Live Current-Time Red Line */}
          {isSelectedToday && (
            <div
              className="absolute left-11 right-0 z-20 pointer-events-none flex items-center transition-[top] duration-700 ease-out"
              style={{ top: `${(nowMinutes / 60) * HOUR_HEIGHT}px` }}
            >
              <span className="w-2 h-2 rounded-full bg-[#EF4444] -ml-1 animate-pulse" />
              <div className="flex-1 h-[1.5px] bg-[#EF4444]" />
            </div>
          )}

          {/* Scheduled Timebox Blocks */}
          {timedBlocks.map((block) => {
            const topPx = (block.startMinutes / 60) * HOUR_HEIGHT;
            const heightPx = Math.max(
              26,
              (block.durationMinutes / 60) * HOUR_HEIGHT
            );
            const linkedTask = block.taskId
              ? tasks.find((t) => t.id === block.taskId)
              : null;
            const isDone = linkedTask?.completed ?? block.completed ?? false;

            return (
              <div
                key={block.id}
                draggable={resizingId !== block.id}
                onDragStart={(e) => {
                  e.stopPropagation();
                  e.dataTransfer.setData('text/timebox-id', block.id);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (block.taskId) setSelectedTaskId(block.taskId);
                }}
                style={{
                  top: `${topPx}px`,
                  height: `${heightPx}px`,
                  backgroundColor: `${block.color}26`,
                  borderColor: `${block.color}88`,
                }}
                className={`group absolute left-12 right-2 z-10 rounded-lg border px-2 py-1 flex flex-col justify-between overflow-hidden cursor-pointer select-none animate-card-in ${
                  resizingId === block.id
                    ? ''
                    : 'transition-[top,height,background-color,border-color,box-shadow] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]'
                }`}
              >
                <div className="flex items-start justify-between gap-1.5 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isDone && (
                      <span className="w-3.5 h-3.5 rounded bg-[#22C55E] text-white flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-medium truncate ${
                        isDone
                          ? 'line-through text-[#6B7280] dark:text-[#9CA3AF]'
                          : 'text-[#111827] dark:text-[#F3F4F6]'
                      }`}
                    >
                      {block.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTimeboxBlock(block.id, {
                          durationMinutes: Math.max(15, block.durationMinutes - 15),
                        });
                      }}
                      aria-label="Shorten 15 minutes"
                      className="md:opacity-0 md:group-hover:opacity-100 p-0.5 text-[#6B7280] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </button>
                    <span className="font-mono text-[10px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                      {block.durationMinutes}m
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTimeboxBlock(block.id, {
                          durationMinutes: Math.min(480, block.durationMinutes + 15),
                        });
                      }}
                      aria-label="Extend 15 minutes"
                      className="md:opacity-0 md:group-hover:opacity-100 p-0.5 text-[#6B7280] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTimeboxBlock(block.id);
                      }}
                      aria-label="Delete timebox block"
                      className="md:opacity-0 md:group-hover:opacity-100 text-[#6B7280] hover:text-[#EF4444] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Bottom Resize Handle (Desktop Mouse) */}
                <div
                  onMouseDown={(e) => handleStartResize(e, block)}
                  className="hidden md:flex h-1.5 w-full cursor-ns-resize opacity-0 group-hover:opacity-100 items-center justify-center"
                >
                  <div className="w-6 h-0.5 rounded-full bg-current opacity-40" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Calendar Footer Icon */}
      <div className="h-9 border-t border-[#E5E7EB] dark:border-[#2A2A2A] px-3 flex items-center justify-between text-xs text-[#6B7280] dark:text-[#9CA3AF] shrink-0">
        <Calendar className="w-4 h-4" />
        <span className="text-[11px] tabular-nums">
          {dayBlocks.reduce((s, b) => s + b.durationMinutes, 0)}m scheduled
        </span>
      </div>
    </aside>
  );
};
