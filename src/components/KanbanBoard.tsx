import React, { useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { addDays, formatColumnDate } from '../utils/dateUtils';
import { DayColumn } from './DayColumn';

export const KanbanBoard: React.FC = () => {
  const { anchorDate, todayKey, focusToday } = usePlanner();
  const visibleDays = Array.from({ length: 5 }, (_, idx) =>
    addDays(anchorDate, idx)
  );
  const [mobileDay, setMobileDay] = useState<string>(anchorDate);

  const activeMobileDay = visibleDays.includes(mobileDay)
    ? mobileDay
    : anchorDate;

  if (focusToday) {
    return (
      <main
        key="focus-today"
        className="flex-1 min-w-0 p-3.5 sm:p-6 overflow-y-auto bg-[#FAFAFA] dark:bg-[#121212] animate-tab-fade"
      >
        <DayColumn dateKey={todayKey} fullWidth />
      </main>
    );
  }

  return (
    <main className="flex-1 min-w-0 flex flex-col overflow-hidden bg-[#FAFAFA] dark:bg-[#121212]">
      {/* Mobile Day Selector Strip (< md) */}
      <div className="md:hidden px-3 pt-3 pb-2 border-b border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] flex items-center gap-1.5 overflow-x-auto shrink-0">
        {visibleDays.map((dk) => {
          const { weekday, dayNumber } = formatColumnDate(dk);
          const isSelected = dk === activeMobileDay;
          const isToday = dk === todayKey;
          return (
            <button
              key={dk}
              type="button"
              onClick={() => setMobileDay(dk)}
              className={`min-h-[40px] flex-1 min-w-[58px] px-2 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 cursor-pointer ${
                isSelected
                  ? 'bg-[#8B5CF6] text-white shadow-sm'
                  : 'bg-[#FAFAFA] dark:bg-[#1E1E1E] text-[#6B7280] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#2A2A2A]'
              }`}
            >
              <span className="text-[10px] font-medium uppercase leading-none">
                {weekday}
              </span>
              <span
                className={`text-xs font-bold tabular-nums leading-none mt-1 transition-colors duration-350 ${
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

      {/* Mobile Single-Day Full-Width Column */}
      <div
        key={`day-${activeMobileDay}`}
        className="md:hidden flex-1 overflow-y-auto p-3.5 animate-tab-fade"
      >
        <DayColumn dateKey={activeMobileDay} fullWidth />
      </div>

      {/* Desktop Multi-Day Horizontal Kanban Board */}
      <div className="hidden md:block flex-1 p-4 overflow-x-auto overflow-y-auto">
        <div className="flex items-start gap-4 min-w-max">
          {visibleDays.map((dk) => (
            <DayColumn key={dk} dateKey={dk} />
          ))}
        </div>
      </div>
    </main>
  );
};
