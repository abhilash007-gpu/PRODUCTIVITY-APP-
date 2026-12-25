import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { TimeboxBlock } from '../types/planner';
import {
  addDays,
  formatColumnDate,
  formatHourHeader,
  getWeekStartSunday,
} from '../utils/dateUtils';
import { DayColumn } from './DayColumn';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 52;

export const CalendarView: React.FC = () => {
  const {
    anchorDate,
    todayKey,
    timeboxOpen,
    tasks,
    labels,
    timeboxes,
    addTimeboxBlock,
    updateTimeboxBlock,
    deleteTimeboxBlock,
    setSelectedTaskId,
  } = usePlanner();

  const [selectedDay, setSelectedDay] = useState<string>(anchorDate);
  const [mobileSubView, setMobileSubView] = useState<'tasks' | 'schedule'>('tasks');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [nowMinutes, setNowMinutes] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    setSelectedDay(anchorDate);
  }, [anchorDate]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 6 * HOUR_HEIGHT - 12;
    }
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const weekStart = getWeekStartSunday(anchorDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const snapTo15 = (mins: number) =>
    Math.max(0, Math.min(1425, Math.round(mins / 15) * 15));

  const handleDropOnDay = (
    e: React.DragEvent<HTMLDivElement>,
    dateKey: string
  ) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const snapped = snapTo15((y / HOUR_HEIGHT) * 60);

    const existingBlockId = e.dataTransfer.getData('text/timebox-id');
    if (existingBlockId) {
      updateTimeboxBlock(existingBlockId, {
        date: dateKey,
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
        date: dateKey,
        startMinutes: snapped,
        durationMinutes: task.estimatedMinutes > 0 ? task.estimatedMinutes : 30,
        color: lbl?.color ?? '#8B5CF6',
        completed: task.completed,
      });
    }
  };

  const handleStartResize = (e: React.MouseEvent, block: TimeboxBlock) => {
    e.stopPropagation();
    e.preventDefault();
    const startY = e.clientY;
    const initialDur = block.durationMinutes;

    const onMove = (ev: MouseEvent) => {
      const deltaY = ev.clientY - startY;
      const deltaMins = Math.round(((deltaY / HOUR_HEIGHT) * 60) / 15) * 15;
      updateTimeboxBlock(block.id, {
        durationMinutes: Math.max(15, Math.min(480, initialDur + deltaMins)),
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const selectedDayBlocks = timeboxes
    .filter((b) => b.date === selectedDay)
    .sort((a, b) => a.startMinutes - b.startMinutes);

  return (
    <div className="flex-1 min-w-0 flex flex-col md:flex-row min-h-0 bg-[#FAFAFA] dark:bg-[#121212]">
      {/* Mobile Week Strip + Day Tasks/Schedule (< md) */}
      <div className="flex md:hidden flex-col flex-1 min-h-0">
        <div className="px-3 pt-2.5 pb-2 border-b border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] flex flex-col gap-2 shrink-0">
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((dk) => {
              const { weekday, dayNumber } = formatColumnDate(dk);
              const isToday = dk === todayKey;
              const isSelected = dk === selectedDay;
              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() => setSelectedDay(dk)}
                  className={`py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 cursor-pointer ${
                    isSelected
                      ? 'bg-[#8B5CF6] text-white shadow-sm'
                      : 'text-[#6B7280] dark:text-[#9CA3AF]'
                  }`}
                >
                  <span className="text-[10px] font-medium">{weekday[0]}</span>
                  <span
                    className={`text-xs font-bold tabular-nums transition-colors duration-350 ${
                      isSelected
                        ? 'text-white'
                        : isToday
                        ? 'text-[#8B5CF6]'
                        : 'text-[#111827] dark:text-[#F3F4F6]'
                    }`}
                  >
                    {dayNumber}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 p-0.5 rounded-lg bg-[#F3F4F6] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A]">
            <button
              type="button"
              onClick={() => setMobileSubView('tasks')}
              className={`py-1.5 rounded-md text-xs font-medium transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                mobileSubView === 'tasks'
                  ? 'bg-white dark:bg-[#262626] text-[#111827] dark:text-[#F3F4F6] shadow-xs'
                  : 'text-[#6B7280] dark:text-[#9CA3AF]'
              }`}
            >
              Day Tasks
            </button>
            <button
              type="button"
              onClick={() => setMobileSubView('schedule')}
              className={`py-1.5 rounded-md text-xs font-medium transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                mobileSubView === 'schedule'
                  ? 'bg-white dark:bg-[#262626] text-[#111827] dark:text-[#F3F4F6] shadow-xs'
                  : 'text-[#6B7280] dark:text-[#9CA3AF]'
              }`}
            >
              Timeline ({selectedDayBlocks.length})
            </button>
          </div>
        </div>

        <div
          key={`${selectedDay}-${mobileSubView}`}
          className="flex-1 overflow-y-auto p-3.5 animate-tab-fade"
        >
          {mobileSubView === 'tasks' ? (
            <DayColumn dateKey={selectedDay} fullWidth />
          ) : (
            <div className="flex flex-col gap-2">
              {selectedDayBlocks.map((b) => (
                <div
                  key={b.id}
                  onClick={() => b.taskId && setSelectedTaskId(b.taskId)}
                  className="p-3 rounded-xl border flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: `${b.color}20`,
                    borderColor: `${b.color}66`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {b.title}
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] font-mono">
                      {b.startMinutes === -1
                        ? 'All Day'
                        : `${formatHourHeader(Math.floor(b.startMinutes / 60))} · ${b.durationMinutes}m`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTimeboxBlock(b.id);
                    }}
                    className="p-1.5 text-[#6B7280] hover:text-[#EF4444]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {selectedDayBlocks.length === 0 && (
                <div className="py-10 text-center text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  No timebox blocks on this day. Switch to the Timebox tab to tap and schedule hours.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Desktop 7-Day Weekly Calendar Grid (md and above) */}
      <div className="hidden md:flex flex-1 min-w-0 flex-col overflow-hidden">
        {/* Week Header Row */}
        <div className="grid grid-cols-[52px_repeat(7,minmax(110px,1fr))] border-b border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] shrink-0">
          <div className="p-2 text-[10px] text-[#6B7280] dark:text-[#9CA3AF] flex items-end justify-end pr-2">
            GMT
          </div>
          {weekDays.map((dk) => {
            const { weekday, dayNumber } = formatColumnDate(dk);
            const isToday = dk === todayKey;
            const isSelected = dk === selectedDay;
            return (
              <button
                key={dk}
                type="button"
                onClick={() => setSelectedDay(dk)}
                className={`py-2 px-2 border-l border-[#E5E7EB] dark:border-[#2A2A2A] flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#8B5CF6]/10'
                    : 'hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E]'
                }`}
              >
                <span
                  className={`text-xs font-medium ${
                    isToday
                      ? 'text-[#8B5CF6]'
                      : 'text-[#6B7280] dark:text-[#9CA3AF]'
                  }`}
                >
                  {weekday}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-xs font-semibold tabular-nums ${
                    isToday
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#111827] dark:text-[#F3F4F6]'
                  }`}
                >
                  {dayNumber}
                </span>
              </button>
            );
          })}
        </div>

        {/* All Day Row */}
        <div className="grid grid-cols-[52px_repeat(7,minmax(110px,1fr))] border-b border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] shrink-0 min-h-[34px]">
          <div className="px-2 py-1.5 text-[10px] text-[#6B7280] dark:text-[#9CA3AF] text-right">
            All Day
          </div>
          {weekDays.map((dk) => {
            const allDay = timeboxes.filter(
              (b) => b.date === dk && b.startMinutes === -1
            );
            return (
              <div
                key={dk}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const taskId = e.dataTransfer.getData('text/task-id');
                  const task = tasks.find((t) => t.id === taskId);
                  if (!task) return;
                  const lbl = labels.find((l) => l.id === task.labelId);
                  addTimeboxBlock({
                    taskId: task.id,
                    title: task.title,
                    date: dk,
                    startMinutes: -1,
                    durationMinutes: 30,
                    color: lbl?.color ?? '#8B5CF6',
                  });
                }}
                className="border-l border-[#E5E7EB] dark:border-[#2A2A2A] p-1 flex flex-col gap-1"
              >
                {allDay.map((b) => (
                  <div
                    key={b.id}
                    className="px-1.5 py-0.5 rounded text-[10px] font-medium text-white truncate flex items-center justify-between"
                    style={{ backgroundColor: b.color }}
                  >
                    <span className="truncate">{b.title}</span>
                    <button
                      type="button"
                      onClick={() => deleteTimeboxBlock(b.id)}
                      className="ml-1 opacity-80 hover:opacity-100"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {/* Scrollable 24h Week Grid */}
        <div ref={scrollRef} className="flex-1 overflow-auto">
          <div className="grid grid-cols-[52px_repeat(7,minmax(110px,1fr))] relative">
            <div style={{ height: `${24 * HOUR_HEIGHT}px` }}>
              {HOURS.map((h) => (
                <div
                  key={h}
                  style={{ height: `${HOUR_HEIGHT}px` }}
                  className="pr-2 text-right font-mono text-[10px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums border-b border-transparent"
                >
                  <span className="-top-1.5 relative">
                    {formatHourHeader(h)}
                  </span>
                </div>
              ))}
            </div>

            {weekDays.map((dk) => {
              const blocks = timeboxes.filter(
                (b) => b.date === dk && b.startMinutes >= 0
              );
              const isToday = dk === todayKey;
              return (
                <div
                  key={dk}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDropOnDay(e, dk)}
                  className="relative border-l border-[#E5E7EB] dark:border-[#2A2A2A]"
                  style={{ height: `${24 * HOUR_HEIGHT}px` }}
                >
                  {HOURS.map((h) => (
                    <div
                      key={h}
                      onClick={() => {
                        setSelectedDay(dk);
                        addTimeboxBlock({
                          taskId: null,
                          title: 'Focus block',
                          date: dk,
                          startMinutes: h * 60,
                          durationMinutes: 30,
                          color: '#8B5CF6',
                        });
                      }}
                      style={{ height: `${HOUR_HEIGHT}px` }}
                      className="border-b border-[#E5E7EB]/70 dark:border-[#2A2A2A]/70 hover:bg-[#F3F4F6]/40 dark:hover:bg-[#1E1E1E]/40 cursor-pointer"
                    />
                  ))}

                  {isToday && (
                    <div
                      className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                      style={{ top: `${(nowMinutes / 60) * HOUR_HEIGHT}px` }}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#EF4444] -ml-1" />
                      <div className="flex-1 h-[1.5px] bg-[#EF4444]" />
                    </div>
                  )}

                  {blocks.map((block) => {
                    const topPx = (block.startMinutes / 60) * HOUR_HEIGHT;
                    const heightPx = Math.max(
                      20,
                      (block.durationMinutes / 60) * HOUR_HEIGHT
                    );
                    const linkedTask = block.taskId
                      ? tasks.find((t) => t.id === block.taskId)
                      : null;
                    const isDone = linkedTask?.completed ?? false;
                    return (
                      <div
                        key={block.id}
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData('text/timebox-id', block.id)
                        }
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
                        className="group absolute left-1 right-1 z-10 rounded-lg border px-1.5 py-1 flex flex-col justify-between overflow-hidden cursor-pointer animate-card-in transition-[top,height,background-color] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      >
                        <div className="flex items-start justify-between gap-1 min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            {isDone && (
                              <span className="w-3 h-3 rounded bg-[#22C55E] text-white flex items-center justify-center shrink-0">
                                <Check className="w-2 h-2 stroke-[3]" />
                              </span>
                            )}
                            <span className="text-[11px] font-medium truncate text-[#111827] dark:text-[#F3F4F6]">
                              {block.title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTimeboxBlock(block.id);
                            }}
                            className="opacity-0 group-hover:opacity-100 text-[#6B7280] hover:text-[#EF4444]"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        <div
                          onMouseDown={(e) => handleStartResize(e, block)}
                          className="h-1.5 w-full cursor-ns-resize opacity-0 group-hover:opacity-100"
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Single-Day Task List Panel in Desktop Calendar View */}
      {timeboxOpen && (
        <div className="hidden md:block w-80 shrink-0 border-l border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] p-3.5 overflow-y-auto animate-drawer-right">
          <DayColumn dateKey={selectedDay} fullWidth />
        </div>
      )}
    </div>
  );
};
