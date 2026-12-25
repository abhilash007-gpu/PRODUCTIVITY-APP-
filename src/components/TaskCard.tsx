import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  GitBranch,
  GripVertical,
  MoreVertical,
  Plus,
  Repeat,
  Square,
  Trash2,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { RecurrenceFrequency, Task } from '../types/planner';
import {
  formatClockMMSS,
  formatDurationBadge,
  formatHoursMinutes,
  formatMinutesTo12Hour,
} from '../utils/dateUtils';

interface TaskCardProps {
  task: Task;
  isBrainDump?: boolean;
}

const RECURRENCE_OPTIONS: { value: RecurrenceFrequency; label: string }[] = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekend', label: 'Every weekend day (Sat & Sun)' },
  { value: 'weekly', label: 'Every week' },
  { value: 'biweekly', label: 'Every 2 weeks' },
  { value: 'monthly', label: 'Every month' },
  { value: 'yearly', label: 'Every year' },
  { value: 'custom', label: 'Custom...' },
];

const TIME_SLOTS_15M = Array.from({ length: 96 }, (_, i) => i * 15);

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  isBrainDump = false,
}) => {
  const {
    labels,
    activeTimer,
    startTimer,
    stopTimer,
    toggleTaskCompleted,
    updateTask,
    setSelectedTaskId,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    duplicateSubtask,
    reorderSubtasks,
    setTaskRecurrence,
    stopTaskRecurrence,
    updateIncompleteInSeries,
    deleteAllInSeries,
  } = usePlanner();

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(task.title);
  const [showTimePanel, setShowTimePanel] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(task.subtasks.length > 0);
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const [showRecurrencePopover, setShowRecurrencePopover] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [customInterval, setCustomInterval] = useState(
    task.recurrence.interval ?? 2
  );
  const [openSubMenuId, setOpenSubMenuId] = useState<string | null>(null);
  const [dragSubIdx, setDragSubIdx] = useState<number | null>(null);

  const label = labels.find((l) => l.id === task.labelId) ?? null;
  const isTimerRunning = activeTimer?.taskId === task.id;
  const completedSubs = task.subtasks.filter((s) => s.completed).length;
  const isRecurring = task.recurrence.frequency !== 'none';

  const commitTitle = () => {
    setEditingTitle(false);
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== task.title) {
      updateTask(task.id, { title: trimmed });
    } else {
      setTitleDraft(task.title);
    }
  };

  const handleSelectRecurrence = (freq: RecurrenceFrequency) => {
    if (freq === 'none') {
      stopTaskRecurrence(task.id);
      setShowRecurrencePopover(false);
      return;
    }
    setTaskRecurrence(task.id, {
      ...task.recurrence,
      frequency: freq,
      interval: freq === 'custom' ? customInterval : undefined,
    });
    if (freq !== 'custom') {
      setShowRecurrencePopover(false);
    }
  };

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/task-id', task.id);
        e.dataTransfer.setData('text/source-date', task.date ?? 'brain_dump');
      }}
      className={`group relative rounded-xl bg-white dark:bg-[#1E1E1E] border animate-card-in transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isTimerRunning
          ? 'border-[#EF4444] shadow-sm shadow-[#EF4444]/10'
          : 'border-[#E5E7EB] dark:border-[#2A2A2A] hover:border-[#D1D5DB] dark:hover:border-[#3A3A3A]'
      }`}
    >
      {/* Main Row */}
      <div className="p-3 flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          {/* Checkbox */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleTaskCompleted(task.id);
            }}
            aria-pressed={task.completed}
            aria-label={`Mark ${task.title} complete`}
            className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] flex items-center justify-center shrink-0 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-90 cursor-pointer ${
              task.completed
                ? 'bg-[#22C55E] border border-[#22C55E] text-white scale-100'
                : 'border border-[#9CA3AF] dark:border-[#6B7280] bg-transparent hover:border-[#8B5CF6]'
            }`}
          >
            {task.completed && <Check className="w-3 h-3 stroke-[3] animate-card-in" />}
          </button>

          {/* Title + Secondary Row */}
          <div className="min-w-0 flex-1">
            {editingTitle ? (
              <input
                type="text"
                autoFocus
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle();
                  if (e.key === 'Escape') {
                    setTitleDraft(task.title);
                    setEditingTitle(false);
                  }
                }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-transparent border-b border-[#8B5CF6] p-0 text-[13px] font-medium text-[#111827] dark:text-[#F3F4F6] focus:outline-none"
              />
            ) : (
              <div
                onClick={() => setSelectedTaskId(task.id)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setTitleDraft(task.title);
                  setEditingTitle(true);
                }}
                className={`text-[13px] font-medium leading-snug cursor-pointer break-words ${
                  task.completed
                    ? 'line-through text-[#6B7280] dark:text-[#9CA3AF]'
                    : 'text-[#111827] dark:text-[#F3F4F6]'
                }`}
              >
                {task.title}
              </div>
            )}

            {/* Active Timer Red Pill */}
            {isTimerRunning && activeTimer && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-[#EF4444]/70 bg-[#EF4444]/10 text-[#EF4444] text-[11px] font-medium tabular-nums">
                <span>
                  Timer active ({formatClockMMSS(activeTimer.elapsedSeconds)})
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stopTimer();
                  }}
                  aria-label="Stop active timer"
                  className="hover:text-red-400 cursor-pointer"
                >
                  <Square className="w-2.5 h-2.5 fill-current" />
                </button>
              </div>
            )}

            {/* Secondary Controls: Label, Repeat, Subtasks */}
            <div
              className={`mt-1.5 flex items-center flex-wrap gap-2.5 text-[11px] text-[#6B7280] dark:text-[#9CA3AF] ${
                label || isRecurring || task.subtasks.length > 0
                  ? 'opacity-100'
                  : 'opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100'
              } transition-opacity duration-350`}
            >
              {/* Select Label Picker */}
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowLabelPicker((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 hover:text-[#111827] dark:hover:text-[#F3F4F6] transition-colors duration-300 cursor-pointer"
                >
                  {label && (
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: label.color }}
                    />
                  )}
                  <span>{label ? label.name : 'Select Label'}</span>
                </button>

                {showLabelPicker && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-0 top-5 z-40 w-40 rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] py-1 shadow-xl animate-popover-in"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        updateTask(task.id, { labelId: null });
                        setShowLabelPicker(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] cursor-pointer"
                    >
                      No label
                    </button>
                    {labels.map((lbl) => (
                      <button
                        key={lbl.id}
                        type="button"
                        onClick={() => {
                          updateTask(task.id, { labelId: lbl.id });
                          setShowLabelPicker(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] flex items-center gap-2 cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: lbl.color }}
                        />
                        <span className="truncate">{lbl.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Repeat Icon + Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isBrainDump && task.date) {
                      setShowRecurrencePopover((v) => !v);
                    }
                  }}
                  title={
                    isBrainDump || !task.date
                      ? 'Tasks in lists (like the Brain Dump) cannot be recurring. This is because they are not associated with a specific date.'
                      : 'Configure recurring schedule'
                  }
                  className={`inline-flex items-center gap-1 ${
                    isBrainDump || !task.date
                      ? 'opacity-45 cursor-not-allowed'
                      : isRecurring
                      ? 'text-[#8B5CF6] cursor-pointer'
                      : 'hover:text-[#111827] dark:hover:text-[#F3F4F6] cursor-pointer'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>

                {showRecurrencePopover && !isBrainDump && task.date && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-0 top-5 z-40 w-64 rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] p-2 shadow-2xl animate-popover-in"
                  >
                    {!isRecurring ? (
                      <div className="flex flex-col gap-0.5">
                        <div className="px-2 py-1 text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                          Make task recurring
                        </div>
                        {RECURRENCE_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectRecurrence(opt.value)}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] cursor-pointer"
                          >
                            {opt.label}
                          </button>
                        ))}
                        {task.recurrence.frequency === 'custom' && (
                          <div className="px-2.5 py-1.5 flex items-center gap-2">
                            <span className="text-[11px]">Every</span>
                            <input
                              type="number"
                              min={1}
                              max={30}
                              value={customInterval}
                              onChange={(e) =>
                                setCustomInterval(
                                  Math.max(1, Number(e.target.value) || 1)
                                )
                              }
                              className="w-12 rounded bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-1.5 py-0.5 text-xs tabular-nums"
                            />
                            <span className="text-[11px]">days</span>
                            <button
                              type="button"
                              onClick={() => {
                                setTaskRecurrence(task.id, {
                                  ...task.recurrence,
                                  frequency: 'custom',
                                  interval: customInterval,
                                });
                                setShowRecurrencePopover(false);
                              }}
                              className="ml-auto px-2 py-0.5 rounded bg-[#8B5CF6] text-white text-[11px]"
                            >
                              Save
                            </button>
                          </div>
                        )}
                        <div className="border-t border-[#E5E7EB] dark:border-[#2A2A2A] mt-1 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowTimePicker((v) => !v)}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] flex items-center gap-1.5 cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {task.recurrence.timeOfDay
                                ? `Time: ${task.recurrence.timeOfDay}`
                                : '+ Add time'}
                            </span>
                          </button>
                          {showTimePicker && (
                            <div className="max-h-40 overflow-y-auto mt-1 rounded-lg border border-[#E5E7EB] dark:border-[#2A2A2A] bg-[#FAFAFA] dark:bg-[#121212]">
                              {TIME_SLOTS_15M.map((mins) => {
                                const hh = String(Math.floor(mins / 60)).padStart(
                                  2,
                                  '0'
                                );
                                const mm = String(mins % 60).padStart(2, '0');
                                const val = `${hh}:${mm}`;
                                return (
                                  <button
                                    key={mins}
                                    type="button"
                                    onClick={() => {
                                      setTaskRecurrence(task.id, {
                                        ...task.recurrence,
                                        frequency:
                                          task.recurrence.frequency === 'none'
                                            ? 'daily'
                                            : task.recurrence.frequency,
                                        timeOfDay: val,
                                      });
                                      setShowTimePicker(false);
                                      setShowRecurrencePopover(false);
                                    }}
                                    className="w-full text-left px-3 py-1 text-[11px] hover:bg-[#8B5CF6] hover:text-white cursor-pointer tabular-nums"
                                  >
                                    {formatMinutesTo12Hour(mins)}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1">
                        <div className="px-2.5 py-1 text-[11px] font-semibold text-[#8B5CF6]">
                          Repeats:{' '}
                          {
                            RECURRENCE_OPTIONS.find(
                              (o) => o.value === task.recurrence.frequency
                            )?.label
                          }
                          {task.recurrence.timeOfDay
                            ? ` at ${task.recurrence.timeOfDay}`
                            : ''}
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowTimePicker((v) => !v)}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] cursor-pointer"
                        >
                          {task.recurrence.timeOfDay
                            ? `Change time (${task.recurrence.timeOfDay})`
                            : '+ Add time to Timebox'}
                        </button>
                        {showTimePicker && (
                          <div className="max-h-36 overflow-y-auto rounded-lg border border-[#E5E7EB] dark:border-[#2A2A2A] bg-[#FAFAFA] dark:bg-[#121212]">
                            {TIME_SLOTS_15M.map((mins) => {
                              const hh = String(Math.floor(mins / 60)).padStart(
                                2,
                                '0'
                              );
                              const mm = String(mins % 60).padStart(2, '0');
                              const val = `${hh}:${mm}`;
                              return (
                                <button
                                  key={mins}
                                  type="button"
                                  onClick={() => {
                                    setTaskRecurrence(task.id, {
                                      ...task.recurrence,
                                      timeOfDay: val,
                                    });
                                    setShowTimePicker(false);
                                    setShowRecurrencePopover(false);
                                  }}
                                  className="w-full text-left px-3 py-1 text-[11px] hover:bg-[#8B5CF6] hover:text-white cursor-pointer tabular-nums"
                                >
                                  {formatMinutesTo12Hour(mins)}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            stopTaskRecurrence(task.id);
                            setShowRecurrencePopover(false);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] cursor-pointer"
                        >
                          Stop repeating
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateIncompleteInSeries(task);
                            setShowRecurrencePopover(false);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] cursor-pointer"
                        >
                          Update all incomplete tasks to match this task
                        </button>
                        {task.seriesId && (
                          <button
                            type="button"
                            onClick={() => {
                              deleteAllInSeries(task.seriesId!);
                              setShowRecurrencePopover(false);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#EF4444] hover:bg-[#EF4444]/10 cursor-pointer"
                          >
                            Delete all instances
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Subtask Toggle + Counter */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSubtasks((v) => !v);
                }}
                className="inline-flex items-center gap-1 hover:text-[#111827] dark:hover:text-[#F3F4F6] tabular-nums cursor-pointer"
                title="Toggle subtasks"
              >
                <GitBranch className="w-3.5 h-3.5" />
                {task.subtasks.length > 0 && (
                  <span>
                    {completedSubs}/{task.subtasks.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Top-Right Time Pill */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowTimePanel((v) => !v);
          }}
          className="px-2 py-0.5 rounded-md bg-[#F3F4F6] dark:bg-[#262626] hover:bg-[#E5E7EB] dark:hover:bg-[#2F2F2F] font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums shrink-0 cursor-pointer"
        >
          {formatDurationBadge(task.estimatedMinutes)}
        </button>
      </div>

      {/* Expandable Inline Actual & Estimated Time Inputs */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`smooth-accordion ${
          showTimePanel ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="smooth-accordion-inner">
          <div className="border-t border-[#E5E7EB] dark:border-[#2A2A2A] px-3 py-2 flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={() => startTimer(task.id)}
              className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all duration-350 active:scale-95 cursor-pointer ${
                isTimerRunning
                  ? 'bg-[#EF4444]/15 text-[#EF4444]'
                  : 'bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#A78BFA]'
              }`}
            >
              {isTimerRunning ? 'Stop timer' : 'Start timer'}
            </button>
            <div className="flex items-center gap-4">
              <label className="flex flex-col items-end gap-0.5">
                <span className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Actual
                </span>
                <span className="font-mono text-[11px] text-[#111827] dark:text-[#F3F4F6] tabular-nums">
                  {formatHoursMinutes(
                    task.actualSeconds +
                      (isTimerRunning && activeTimer
                        ? activeTimer.elapsedSeconds
                        : 0)
                  )}
                </span>
              </label>
              <label className="flex flex-col items-end gap-0.5">
                <span className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Estimated (m)
                </span>
                <input
                  type="number"
                  min={0}
                  max={600}
                  value={task.estimatedMinutes}
                  onChange={(e) =>
                    updateTask(task.id, {
                      estimatedMinutes: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-14 text-right rounded bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-1.5 py-0.5 font-mono text-[11px] tabular-nums focus:outline-none focus:border-[#8B5CF6] transition-colors duration-350"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Subtasks */}
      {showSubtasks && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="border-t border-[#E5E7EB] dark:border-[#2A2A2A] px-2.5 py-2 flex flex-col gap-1.5 animate-tab-fade"
        >
          {task.subtasks.map((sub, idx) => (
            <div
              key={sub.id}
              draggable
              onDragStart={() => setDragSubIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragSubIdx !== null && dragSubIdx !== idx) {
                  reorderSubtasks(task.id, dragSubIdx, idx);
                }
                setDragSubIdx(null);
              }}
              className="relative flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]"
            >
              <GripVertical className="w-3.5 h-3.5 text-[#9CA3AF] cursor-grab shrink-0" />
              <button
                type="button"
                onClick={() =>
                  updateSubtask(task.id, sub.id, { completed: !sub.completed })
                }
                aria-label="Toggle subtask"
                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 cursor-pointer ${
                  sub.completed
                    ? 'bg-[#22C55E] text-white'
                    : 'border border-[#9CA3AF] dark:border-[#6B7280]'
                }`}
              >
                {sub.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </button>
              <input
                type="text"
                value={sub.title}
                onChange={(e) =>
                  updateSubtask(task.id, sub.id, { title: e.target.value })
                }
                placeholder="Subtask description"
                className={`w-full bg-transparent border-0 p-0 text-xs focus:outline-none placeholder:text-[#9CA3AF] ${
                  sub.completed
                    ? 'line-through text-[#6B7280] dark:text-[#9CA3AF]'
                    : 'text-[#111827] dark:text-[#F3F4F6]'
                }`}
              />
              <button
                type="button"
                onClick={() =>
                  setOpenSubMenuId(openSubMenuId === sub.id ? null : sub.id)
                }
                aria-label="Subtask menu"
                className="text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {openSubMenuId === sub.id && (
                <div className="absolute right-1 top-8 z-30 w-32 rounded-lg bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] py-1 shadow-xl animate-popover-in">
                  <button
                    type="button"
                    onClick={() => {
                      duplicateSubtask(task.id, sub.id);
                      setOpenSubMenuId(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteSubtask(task.id, sub.id);
                      setOpenSubMenuId(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-xs text-[#EF4444] hover:bg-[#EF4444]/10 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() => addSubtask(task.id, '')}
            className="inline-flex items-center gap-1.5 px-1.5 py-1 text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] w-fit cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add subtask</span>
          </button>
        </div>
      )}
    </div>
  );
};
