import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  GripVertical,
  MoreVertical,
  Plus,
  Repeat,
  Tag,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { RecurrenceFrequency } from '../types/planner';
import { formatHoursMinutes } from '../utils/dateUtils';

const RECURRENCE_LABELS: { value: RecurrenceFrequency; label: string }[] = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekend', label: 'Every weekend day (Sat & Sun)' },
  { value: 'weekly', label: 'Every week' },
  { value: 'biweekly', label: 'Every 2 weeks' },
  { value: 'monthly', label: 'Every month' },
  { value: 'yearly', label: 'Every year' },
  { value: 'custom', label: 'Custom...' },
];

export const TaskDetailModal: React.FC = () => {
  const {
    tasks,
    labels,
    lists,
    selectedTaskId,
    setSelectedTaskId,
    todayKey,
    activeTimer,
    settings,
    startTimer,
    stopTimer,
    toggleTaskCompleted,
    updateTask,
    deleteTask,
    duplicateTask,
    addSubtask,
    updateSubtask,
    deleteSubtask,
    reorderSubtasks,
    setTaskRecurrence,
    stopTaskRecurrence,
    updateIncompleteInSeries,
    deleteAllInSeries,
    addTimeboxBlock,
  } = usePlanner();

  const [menuOpen, setMenuOpen] = useState(false);
  const [editingEst, setEditingEst] = useState(false);
  const [editingActual, setEditingActual] = useState(false);
  const [dragSubIdx, setDragSubIdx] = useState<number | null>(null);

  const task = tasks.find((t) => t.id === selectedTaskId);
  if (!task) return null;

  const isTimerRunning = activeTimer?.taskId === task.id;
  const isRecurring = task.recurrence.frequency !== 'none';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-backdrop-fade"
      onClick={() => setSelectedTaskId(null)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-modal-in"
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => toggleTaskCompleted(task.id)}
              aria-label={`Toggle ${task.title}`}
              className={`w-5 h-5 rounded-[5px] flex items-center justify-center shrink-0 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-90 cursor-pointer ${
                task.completed
                  ? 'bg-[#22C55E] text-white'
                  : 'border border-[#9CA3AF] dark:border-[#6B7280]'
              }`}
            >
              {task.completed && <Check className="w-3.5 h-3.5 stroke-[3] animate-card-in" />}
            </button>
            <input
              type="text"
              value={task.title}
              onChange={(e) => updateTask(task.id, { title: e.target.value })}
              className="w-full bg-transparent border-0 p-0 text-lg font-bold text-[#111827] dark:text-[#F3F4F6] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Task actions"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A] cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSelectedTaskId(null)}
              aria-label="Close modal"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-8 top-9 z-40 w-56 rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] py-1 shadow-2xl animate-popover-in">
                {task.seriesId && (
                  <button
                    type="button"
                    onClick={() => {
                      updateIncompleteInSeries(task);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] cursor-pointer"
                  >
                    Update all incomplete tasks...
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    duplicateTask(task.id);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#262626] flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Duplicate task</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteTask(task.id);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-[#EF4444] hover:bg-[#EF4444]/10 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete this task</span>
                </button>
                {task.seriesId && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteAllInSeries(task.seriesId!);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#EF4444] hover:bg-[#EF4444]/10 flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete all instances</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Properties Grid */}
          <div className="px-6 pb-5 flex flex-col gap-3.5 text-[13px]">
            {/* Task Date */}
            <div className="grid grid-cols-[110px_1fr] sm:grid-cols-[140px_1fr] items-center">
              <div className="flex items-center gap-2 text-[#6B7280] dark:text-[#9CA3AF]">
                <Calendar className="w-4 h-4" />
                <span>Task date</span>
              </div>
              <div className="flex items-center flex-wrap gap-2.5">
                <input
                  type="date"
                  value={task.date ?? ''}
                  onChange={(e) =>
                    updateTask(task.id, {
                      date: e.target.value || null,
                    })
                  }
                  className="bg-transparent text-xs font-medium text-[#111827] dark:text-[#F3F4F6] border border-[#E5E7EB] dark:border-[#2A2A2A] rounded-lg px-2 py-1 focus:outline-none focus:border-[#8B5CF6]"
                />
                {task.date !== null ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateTask(task.id, { date: null, listId: lists[0].id })
                    }
                    className="text-xs text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#7C3AED] dark:hover:text-[#A78BFA] cursor-pointer"
                  >
                    Move this task to a list
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => updateTask(task.id, { date: todayKey })}
                    className="text-xs text-[#7C3AED] dark:text-[#A78BFA] hover:underline cursor-pointer"
                  >
                    Schedule for Today
                  </button>
                )}
              </div>
            </div>

            {/* Estimated Time */}
            <div className="grid grid-cols-[110px_1fr] sm:grid-cols-[140px_1fr] items-center">
              <div className="flex items-center gap-2 text-[#6B7280] dark:text-[#9CA3AF]">
                <Clock className="w-4 h-4" />
                <span>Estimated time</span>
              </div>
              <div>
                {editingEst ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={600}
                      autoFocus
                      defaultValue={task.estimatedMinutes}
                      onBlur={(e) => {
                        updateTask(task.id, {
                          estimatedMinutes: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        });
                        setEditingEst(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          updateTask(task.id, {
                            estimatedMinutes: Math.max(
                              0,
                              Number((e.target as HTMLInputElement).value) || 0
                            ),
                          });
                          setEditingEst(false);
                        }
                      }}
                      className="w-20 rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-2 py-1 text-xs tabular-nums focus:outline-none focus:border-[#8B5CF6]"
                    />
                    <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                      minutes
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingEst(true)}
                    className="text-xs text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] tabular-nums cursor-pointer"
                  >
                    {task.estimatedMinutes > 0
                      ? formatHoursMinutes(task.estimatedMinutes * 60)
                      : 'Click to edit'}
                  </button>
                )}
              </div>
            </div>

            {/* Actual Time + Start Timer */}
            <div className="grid grid-cols-[110px_1fr] sm:grid-cols-[140px_1fr] items-center">
              <div className="flex items-center gap-2 text-[#6B7280] dark:text-[#9CA3AF]">
                <Timer className="w-4 h-4" />
                <span>Actual time</span>
              </div>
              <div className="flex items-center flex-wrap gap-2.5">
                {editingActual ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={600}
                      autoFocus
                      defaultValue={Math.floor(task.actualSeconds / 60)}
                      onBlur={(e) => {
                        updateTask(task.id, {
                          actualSeconds:
                            Math.max(0, Number(e.target.value) || 0) * 60,
                        });
                        setEditingActual(false);
                      }}
                      className="w-20 rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-2 py-1 text-xs tabular-nums focus:outline-none"
                    />
                    <span className="text-xs text-[#6B7280]">minutes</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingActual(true)}
                    className="text-xs text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] tabular-nums cursor-pointer"
                  >
                    {task.actualSeconds > 0 || isTimerRunning
                      ? formatHoursMinutes(
                          task.actualSeconds +
                            (isTimerRunning && activeTimer
                              ? activeTimer.elapsedSeconds
                              : 0)
                        )
                      : 'Click to edit'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    isTimerRunning ? stopTimer() : startTimer(task.id, 'stopwatch')
                  }
                  className={`text-xs font-medium cursor-pointer ${
                    isTimerRunning
                      ? 'text-[#EF4444]'
                      : 'text-[#7C3AED] dark:text-[#A78BFA] hover:underline'
                  }`}
                >
                  {isTimerRunning ? 'Stop timer' : 'Start timer'}
                </button>

                {settings.powerFeatures.pomodoro && !isTimerRunning && (
                  <button
                    type="button"
                    onClick={() => startTimer(task.id, 'pomodoro')}
                    className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#7C3AED] cursor-pointer"
                  >
                    · Start Pomodoro (25m)
                  </button>
                )}
              </div>
            </div>

            {/* Label */}
            <div className="grid grid-cols-[110px_1fr] sm:grid-cols-[140px_1fr] items-center">
              <div className="flex items-center gap-2 text-[#6B7280] dark:text-[#9CA3AF]">
                <Tag className="w-4 h-4" />
                <span>Label</span>
              </div>
              <div>
                <select
                  value={task.labelId ?? ''}
                  onChange={(e) =>
                    updateTask(task.id, { labelId: e.target.value || null })
                  }
                  className="bg-transparent text-xs font-medium text-[#111827] dark:text-[#F3F4F6] focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-[#1E1E1E]">
                    Select a label
                  </option>
                  {labels.map((l) => (
                    <option
                      key={l.id}
                      value={l.id}
                      className="bg-white dark:bg-[#1E1E1E]"
                    >
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Repeats */}
            <div className="grid grid-cols-[110px_1fr] sm:grid-cols-[140px_1fr] items-center">
              <div className="flex items-center gap-2 text-[#6B7280] dark:text-[#9CA3AF]">
                <Repeat className="w-4 h-4" />
                <span>Repeats</span>
              </div>
              <div>
                {task.date === null ? (
                  <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    Assign a date to make recurring
                  </span>
                ) : (
                  <select
                    value={task.recurrence.frequency}
                    onChange={(e) => {
                      const freq = e.target.value as RecurrenceFrequency;
                      if (freq === 'none') {
                        stopTaskRecurrence(task.id);
                      } else {
                        setTaskRecurrence(task.id, {
                          ...task.recurrence,
                          frequency: freq,
                        });
                      }
                    }}
                    className="bg-transparent text-xs font-medium text-[#111827] dark:text-[#F3F4F6] focus:outline-none cursor-pointer"
                  >
                    {RECURRENCE_LABELS.map((opt) => (
                      <option
                        key={opt.value}
                        value={opt.value}
                        className="bg-white dark:bg-[#1E1E1E]"
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
                {isRecurring && task.recurrence.timeOfDay && (
                  <span className="ml-2 text-[11px] text-[#8B5CF6]">
                    at {task.recurrence.timeOfDay}
                  </span>
                )}
              </div>
            </div>

            {/* Quick Timebox Action (Touch & Keyboard Friendly) */}
            <div className="grid grid-cols-[110px_1fr] sm:grid-cols-[140px_1fr] items-center">
              <div className="flex items-center gap-2 text-[#6B7280] dark:text-[#9CA3AF]">
                <Clock className="w-4 h-4" />
                <span>Timebox</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const hour = Number(e.target.value);
                    if (Number.isNaN(hour) || e.target.value === '') return;
                    const lbl = labels.find((l) => l.id === task.labelId);
                    addTimeboxBlock({
                      taskId: task.id,
                      title: task.title,
                      date: task.date ?? todayKey,
                      startMinutes: hour * 60,
                      durationMinutes:
                        task.estimatedMinutes > 0 ? task.estimatedMinutes : 30,
                      color: lbl?.color ?? '#8B5CF6',
                      completed: task.completed,
                    });
                    e.target.value = '';
                  }}
                  className="bg-transparent text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-[#1E1E1E]">
                    + Schedule on timeline
                  </option>
                  {Array.from({ length: 16 }, (_, i) => i + 6).map((h) => (
                    <option
                      key={h}
                      value={h}
                      className="bg-white dark:bg-[#1E1E1E] text-[#111827] dark:text-[#F3F4F6]"
                    >
                      {h === 12 ? '12:00 PM' : h > 12 ? `${h - 12}:00 PM` : `${h}:00 AM`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="border-t border-[#E5E7EB] dark:border-[#2A2A2A] px-6 py-4">
            <div className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] mb-2">
              Notes
            </div>
            <textarea
              rows={3}
              value={task.notes}
              onChange={(e) => updateTask(task.id, { notes: e.target.value })}
              placeholder="Add any notes to the task"
              className="w-full bg-transparent border-0 p-0 text-[13px] text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] resize-none focus:outline-none"
            />
          </div>

          {/* Subtasks */}
          <div className="border-t border-[#E5E7EB] dark:border-[#2A2A2A] px-6 py-4 flex flex-col gap-2">
            <div className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              Subtasks
            </div>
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
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#FAFAFA] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]"
              >
                <GripVertical className="w-3.5 h-3.5 text-[#9CA3AF] cursor-grab shrink-0" />
                <button
                  type="button"
                  onClick={() =>
                    updateSubtask(task.id, sub.id, { completed: !sub.completed })
                  }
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
                  className={`w-full bg-transparent border-0 p-0 text-xs focus:outline-none ${
                    sub.completed
                      ? 'line-through text-[#6B7280] dark:text-[#9CA3AF]'
                      : 'text-[#111827] dark:text-[#F3F4F6]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => deleteSubtask(task.id, sub.id)}
                  aria-label="Delete subtask"
                  className="text-[#9CA3AF] hover:text-[#EF4444] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => addSubtask(task.id, '')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111827] dark:text-[#F3F4F6] hover:text-[#7C3AED] dark:hover:text-[#A78BFA] pt-1 w-fit cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add subtask</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
