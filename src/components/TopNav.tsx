import React, { useState } from 'react';
import {
  BarChart3,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListTodo,
  PanelLeft,
  PanelRight,
  Search,
  Sparkles,
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { formatColumnDate } from '../utils/dateUtils';

export const TopNav: React.FC = () => {
  const {
    anchorDate,
    view,
    setView,
    brainDumpOpen,
    setBrainDumpOpen,
    timeboxOpen,
    setTimeboxOpen,
    shiftAnchorDays,
    goToToday,
    shiftTimeboxDay,
    selectedTimeboxDate,
    todayKey,
    setSelectedTimeboxDate,
    setSearchOpen,
    filterLabelId,
    setFilterLabelId,
    filterStatus,
    setFilterStatus,
    labels,
    settings,
    setSettingsOpen,
    setDailyPlanningOpen,
    setAnalyticsOpen,
  } = usePlanner();

  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const { monthYear } = formatColumnDate(anchorDate);

  const initials = settings.displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || 'AP';

  const hasActiveFilter = filterLabelId !== null || filterStatus !== 'all';

  return (
    <header className="h-12 border-b border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#121212] px-3 sm:px-4 flex items-center justify-between gap-3 shrink-0 select-none">
      {/* Left: App Wordmark + Sidebar / Date Controls */}
      <div className="flex items-center gap-2 sm:gap-5 min-w-0">
        <span
          className="text-xl sm:text-[22px] font-semibold tracking-tight text-[#111827] dark:text-[#F3F4F6] whitespace-nowrap"
          style={{ fontFamily: 'var(--font-brand)' }}
        >
          cadence
        </span>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setBrainDumpOpen((v) => !v)}
            aria-label="Toggle Brain Dump sidebar"
            title="Toggle Brain Dump"
            className={`hidden md:flex w-7 h-7 rounded-md items-center justify-center transition-colors cursor-pointer ${
              brainDumpOpen
                ? 'bg-[#F3F4F6] dark:bg-[#1E1E1E] text-[#111827] dark:text-[#F3F4F6]'
                : 'text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E]'
            }`}
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={goToToday}
            className="px-2 sm:px-2.5 py-1 rounded-md bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] text-xs font-medium text-[#111827] dark:text-[#F3F4F6] hover:bg-[#F9FAFB] dark:hover:bg-[#262626] transition-colors whitespace-nowrap cursor-pointer"
          >
            Today
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => shiftAnchorDays(view === 'calendar' ? -7 : -1)}
              aria-label="Previous"
              className="w-7 h-7 sm:w-6 sm:h-6 rounded flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => shiftAnchorDays(view === 'calendar' ? 7 : 1)}
              aria-label="Next"
              className="w-7 h-7 sm:w-6 sm:h-6 rounded flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {view === 'calendar' && (
            <div className="hidden md:flex items-center gap-2 ml-2">
              <span className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] whitespace-nowrap">
                {monthYear}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                <span>Week</span>
                <ChevronDown className="w-3 h-3" />
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Center-Right + Right: Tools, View Switcher, Avatar, Timebox Header */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {settings.powerFeatures.dailyPlanning && (
          <button
            type="button"
            onClick={() => setDailyPlanningOpen(true)}
            title="Daily Planning (Ctrl+Shift+P)"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#A78BFA] text-xs font-medium hover:bg-[#8B5CF6]/25 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Plan</span>
          </button>
        )}

        {settings.powerFeatures.analytics && (
          <button
            type="button"
            onClick={() => setAnalyticsOpen(true)}
            title="Time Analytics"
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E] cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          title="Search tasks (Ctrl+K)"
          aria-label="Search tasks"
          className="w-7 h-7 rounded-md flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E] cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setFilterMenuOpen((v) => !v)}
            className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              hasActiveFilter
                ? 'bg-[#8B5CF6]/15 border-[#8B5CF6] text-[#7C3AED] dark:text-[#C4B5FD]'
                : 'bg-white dark:bg-[#1E1E1E] border-[#E5E7EB] dark:border-[#2A2A2A] text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
            }`}
          >
            Filter
          </button>

          {filterMenuOpen && (
            <div className="absolute right-0 top-9 z-40 w-56 rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] p-3 shadow-xl flex flex-col gap-3 animate-popover-in">
              <div>
                <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF] mb-1.5">
                  Completion Status
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(['all', 'open', 'completed'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFilterStatus(s)}
                      className={`py-1 rounded-md text-[11px] capitalize cursor-pointer ${
                        filterStatus === s
                          ? 'bg-[#8B5CF6] text-white font-medium'
                          : 'text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF] mb-1.5">
                  Label
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterLabelId(null)}
                    className={`px-2 py-0.5 rounded-md text-[11px] cursor-pointer ${
                      filterLabelId === null
                        ? 'bg-[#8B5CF6] text-white font-medium'
                        : 'bg-[#F3F4F6] dark:bg-[#262626] text-[#6B7280] dark:text-[#9CA3AF]'
                    }`}
                  >
                    All
                  </button>
                  {labels.map((lbl) => (
                    <button
                      key={lbl.id}
                      type="button"
                      onClick={() =>
                        setFilterLabelId(
                          filterLabelId === lbl.id ? null : lbl.id
                        )
                      }
                      className={`px-2 py-0.5 rounded-md text-[11px] flex items-center gap-1.5 cursor-pointer border ${
                        filterLabelId === lbl.id
                          ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#111827] dark:text-white font-medium'
                          : 'border-transparent bg-[#F3F4F6] dark:bg-[#262626] text-[#6B7280] dark:text-[#9CA3AF]'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: lbl.color }}
                      />
                      <span>{lbl.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterLabelId(null);
                    setFilterStatus('all');
                  }}
                  className="text-xs text-[#7C3AED] dark:text-[#A78BFA] hover:underline text-left cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Segmented View Switcher: Calendar | Tasks (Desktop) */}
        <div
          role="tablist"
          aria-label="Workspace view"
          className="hidden md:inline-flex items-center p-0.5 rounded-lg bg-[#F3F4F6] dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'calendar'}
            onClick={() => setView('calendar')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 cursor-pointer ${
              view === 'calendar'
                ? 'bg-white dark:bg-[#262626] text-[#111827] dark:text-[#F3F4F6] shadow-xs'
                : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'tasks'}
            onClick={() => setView('tasks')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 cursor-pointer ${
              view === 'tasks'
                ? 'bg-white dark:bg-[#262626] text-[#111827] dark:text-[#F3F4F6] shadow-xs'
                : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F3F4F6]'
            }`}
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>Tasks</span>
          </button>
        </div>

        {/* User Avatar Circle -> opens Settings Modal */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          title="Settings (Ctrl+,)"
          aria-label="Open settings"
          className="w-8 h-8 sm:w-7 sm:h-7 rounded-full bg-[#E5E7EB] dark:bg-[#262626] border border-[#D1D5DB] dark:border-[#3A3A3A] flex items-center justify-center text-[11px] font-semibold text-[#111827] dark:text-[#F3F4F6] hover:border-[#8B5CF6] hover:scale-105 active:scale-95 transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden cursor-pointer shrink-0"
        >
          {settings.avatarDataUrl ? (
            <img
              src={settings.avatarDataUrl}
              alt={settings.displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            initials
          )}
        </button>

        {/* Right Timebox Panel Toggle + Header Controls (Desktop) */}
        <div className="hidden md:flex items-center gap-1.5 pl-1 border-l border-[#E5E7EB] dark:border-[#2A2A2A]">
          <button
            type="button"
            onClick={() => setTimeboxOpen((v) => !v)}
            aria-label="Toggle Timebox panel"
            title="Toggle Timebox"
            className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
              timeboxOpen
                ? 'bg-[#F3F4F6] dark:bg-[#1E1E1E] text-[#111827] dark:text-[#F3F4F6]'
                : 'text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E1E1E]'
            }`}
          >
            <PanelRight className="w-4 h-4" />
          </button>

          {timeboxOpen && view === 'tasks' && (
            <div className="hidden lg:flex items-center gap-2 ml-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#111827] dark:text-[#F3F4F6]">
                <Clock className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#9CA3AF]" />
                <span>Timebox</span>
              </div>
              <div className="flex items-center gap-1 ml-2">
                <button
                  type="button"
                  onClick={() => shiftTimeboxDay(-1)}
                  aria-label="Previous timeline day"
                  className="w-5 h-5 rounded flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTimeboxDate(todayKey)}
                  className={`px-2 py-0.5 rounded border text-[11px] font-medium cursor-pointer ${
                    selectedTimeboxDate === todayKey
                      ? 'bg-white dark:bg-[#1E1E1E] border-[#E5E7EB] dark:border-[#2A2A2A] text-[#111827] dark:text-[#F3F4F6]'
                      : 'border-transparent text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => shiftTimeboxDay(1)}
                  aria-label="Next timeline day"
                  className="w-5 h-5 rounded flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
