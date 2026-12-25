import React from 'react';
import {
  BarChart3,
  Check,
  Repeat,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import {
  formatDurationBadge,
  formatHoursMinutes,
} from '../utils/dateUtils';

export const QuickSearchModal: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    tasks,
    labels,
    setSelectedTaskId,
  } = usePlanner();

  if (!searchOpen) return null;

  const q = searchQuery.trim().toLowerCase();
  const matches = tasks
    .filter((t) => !q || t.title.toLowerCase().includes(q))
    .slice(0, 12);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-start justify-center pt-20 p-4 animate-backdrop-fade"
      onClick={() => setSearchOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] shadow-2xl overflow-hidden animate-modal-in"
      >
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#2A2A2A] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF]" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks by title..."
            className="flex-1 bg-transparent border-0 text-sm text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="text-[#9CA3AF] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 flex flex-col gap-1">
          {matches.map((t) => {
            const lbl = labels.find((l) => l.id === t.labelId);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTaskId(t.id);
                  setSearchOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-[#262626] flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 ${
                      t.completed
                        ? 'bg-[#22C55E] text-white'
                        : 'border border-[#9CA3AF]'
                    }`}
                  >
                    {t.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="text-xs font-medium truncate text-[#111827] dark:text-[#F3F4F6]">
                    {t.title}
                  </span>
                  {lbl && (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: lbl.color }}
                    />
                  )}
                </div>
                <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] font-mono shrink-0">
                  {t.date ?? 'Brain Dump'}
                </span>
              </button>
            );
          })}
          {matches.length === 0 && (
            <div className="py-8 text-center text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              No matching tasks found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ShortcutsModal: React.FC = () => {
  const { shortcutsModalOpen, setShortcutsModalOpen, settings } = usePlanner();
  if (!shortcutsModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-backdrop-fade"
      onClick={() => setShortcutsModalOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] p-5 shadow-2xl animate-modal-in"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold">Keyboard Shortcuts</h3>
          <button
            type="button"
            onClick={() => setShortcutsModalOpen(false)}
            className="text-[#9CA3AF] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {settings.shortcuts.map((sc) => (
            <div
              key={sc.id}
              className="flex items-center justify-between py-1.5 text-xs"
            >
              <span
                className={
                  sc.enabled
                    ? 'text-[#111827] dark:text-[#F3F4F6]'
                    : 'text-[#9CA3AF] line-through'
                }
              >
                {sc.label}
              </span>
              <kbd className="px-2 py-0.5 rounded bg-[#F3F4F6] dark:bg-[#262626] border border-[#E5E7EB] dark:border-[#3A3A3A] font-mono text-[11px]">
                {sc.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const PowerFeatureModals: React.FC = () => {
  const {
    dailyPlanningOpen,
    setDailyPlanningOpen,
    analyticsOpen,
    setAnalyticsOpen,
    tasks,
    labels,
    todayKey,
    moveTask,
    timeboxes,
  } = usePlanner();

  const brainDumpTasks = tasks.filter((t) => t.date === null && !t.completed);
  const todayTasks = tasks.filter((t) => t.date === todayKey);

  const totalEst = tasks.reduce((s, t) => s + t.estimatedMinutes, 0);
  const totalActualSec = tasks.reduce((s, t) => s + t.actualSeconds, 0);
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <>
      {dailyPlanningOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-backdrop-fade"
          onClick={() => setDailyPlanningOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] p-6 shadow-2xl flex flex-col gap-4 animate-modal-in"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
                <h3 className="text-sm font-bold">Daily Planning</h3>
              </div>
              <button
                type="button"
                onClick={() => setDailyPlanningOpen(false)}
                className="text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Pull tasks from your Brain Dump into Today ({todayTasks.length}{' '}
              scheduled today).
            </div>

            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
              {brainDumpTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]"
                >
                  <span className="text-xs font-medium truncate">{t.title}</span>
                  <button
                    type="button"
                    onClick={() => moveTask(t.id, todayKey)}
                    className="px-2.5 py-1 rounded-md bg-[#8B5CF6] text-white text-[11px] font-medium cursor-pointer"
                  >
                    Move to Today
                  </button>
                </div>
              ))}
              {brainDumpTasks.length === 0 && (
                <div className="py-4 text-center text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  Brain Dump is clear for today.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {analyticsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-backdrop-fade"
          onClick={() => setAnalyticsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] p-6 shadow-2xl flex flex-col gap-5 animate-modal-in"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#8B5CF6]" />
                <h3 className="text-sm font-bold">Time &amp; Task Analytics</h3>
              </div>
              <button
                type="button"
                onClick={() => setAnalyticsOpen(false)}
                className="text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]">
                <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Completed
                </div>
                <div className="text-lg font-bold tabular-nums mt-0.5">
                  {completedCount}/{tasks.length}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]">
                <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Actual Time
                </div>
                <div className="text-lg font-bold tabular-nums mt-0.5">
                  {formatHoursMinutes(totalActualSec)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]">
                <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Timeboxed
                </div>
                <div className="text-lg font-bold tabular-nums mt-0.5">
                  {formatDurationBadge(
                    timeboxes.reduce((s, b) => s + b.durationMinutes, 0)
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                Tasks by Label (Est. {formatDurationBadge(totalEst)})
              </div>
              {labels.map((lbl) => {
                const count = tasks.filter((t) => t.labelId === lbl.id).length;
                return (
                  <div
                    key={lbl.id}
                    className="flex items-center justify-between text-xs py-1"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: lbl.color }}
                      />
                      <span>{lbl.name}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[#6B7280] dark:text-[#9CA3AF]">
                      {count} tasks
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const RecurringToast: React.FC = () => {
  const {
    recurringToastTask,
    updateIncompleteInSeries,
    dismissRecurringToast,
  } = usePlanner();

  if (!recurringToastTask) return null;

  return (
    <div className="fixed bottom-16 left-3 right-3 md:bottom-4 md:left-4 md:right-auto z-40 max-w-sm rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] p-3.5 shadow-2xl flex items-start gap-3 animate-float-up">
      <Repeat className="w-4 h-4 text-[#8B5CF6] mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-[#111827] dark:text-[#F3F4F6]">
          Apply changes to future tasks?
        </div>
        <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
          Update all future tasks to match this one.
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => updateIncompleteInSeries(recurringToastTask)}
          className="px-2.5 py-1 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-medium text-white cursor-pointer"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={dismissRecurringToast}
          aria-label="Dismiss toast"
          className="p-1 text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
