import React from 'react';
import { Square, Timer } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { formatClockMMSS } from '../utils/dateUtils';

export const FloatingTimer: React.FC = () => {
  const { activeTimer, tasks, stopTimer, setSelectedTaskId } = usePlanner();

  if (!activeTimer) return null;
  const task = tasks.find((t) => t.id === activeTimer.taskId);
  if (!task) return null;

  const isPomodoro = activeTimer.mode === 'pomodoro';
  const displaySeconds = isPomodoro
    ? Math.max(0, activeTimer.pomodoroTargetSeconds - activeTimer.elapsedSeconds)
    : activeTimer.elapsedSeconds;

  return (
    <div className="fixed bottom-16 right-3 md:bottom-4 md:right-4 z-40 rounded-xl bg-[#1E1E1E] border border-[#EF4444]/70 text-[#F3F4F6] px-3.5 py-2.5 shadow-2xl flex items-center gap-3 max-w-xs animate-float-up">
      <div className="w-2 h-2 rounded-full bg-[#EF4444] shrink-0 animate-pulse" />
      <button
        type="button"
        onClick={() => setSelectedTaskId(task.id)}
        className="flex flex-col text-left min-w-0 flex-1 cursor-pointer"
      >
        <span className="text-[10px] text-[#9CA3AF] flex items-center gap-1">
          <Timer className="w-3 h-3 text-[#EF4444]" />
          <span>{isPomodoro ? 'Pomodoro focus' : 'Timer active'}</span>
        </span>
        <span className="text-xs font-semibold truncate">{task.title}</span>
      </button>

      <span className="font-mono text-sm font-semibold text-[#EF4444] tabular-nums">
        {formatClockMMSS(displaySeconds)}
      </span>

      <button
        type="button"
        onClick={stopTimer}
        aria-label="Stop active timer"
        className="w-7 h-7 rounded-lg bg-[#EF4444]/15 hover:bg-[#EF4444]/30 text-[#EF4444] flex items-center justify-center shrink-0 transition-all duration-350 active:scale-95 cursor-pointer"
      >
        <Square className="w-3.5 h-3.5 fill-current" />
      </button>
    </div>
  );
};
