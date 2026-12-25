import React, { useEffect } from 'react';
import { Brain, Calendar, Clock, ListTodo } from 'lucide-react';
import { BrainDumpSidebar } from './components/BrainDumpSidebar';
import { CalendarView } from './components/CalendarView';
import { FloatingTimer } from './components/FloatingTimer';
import { KanbanBoard } from './components/KanbanBoard';
import {
  PowerFeatureModals,
  QuickSearchModal,
  RecurringToast,
  ShortcutsModal,
} from './components/QuickModals';
import { SettingsModal } from './components/SettingsModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { TimeboxPanel } from './components/TimeboxPanel';
import { TopNav } from './components/TopNav';
import { PlannerProvider, usePlanner } from './context/PlannerContext';

const PlannerShell: React.FC = () => {
  const {
    view,
    mobileTab,
    setMobileTab,
    setView,
    brainDumpOpen,
    timeboxOpen,
    settings,
    setSearchOpen,
    setFocusToday,
    setShortcutsModalOpen,
    setDailyPlanningOpen,
    setSettingsOpen,
  } = usePlanner();

  useEffect(() => {
    const isEnabled = (id: string) =>
      settings.shortcuts.find((s) => s.id === id)?.enabled ?? true;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (!isEnabled('search')) return;
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        if (!isEnabled('openSettings')) return;
        e.preventDefault();
        setSettingsOpen(true);
        return;
      }

      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'p'
      ) {
        if (!isEnabled('dailyPlanning')) return;
        e.preventDefault();
        setDailyPlanningOpen(true);
        return;
      }

      if (isTyping) return;

      if (e.shiftKey && e.key.toLowerCase() === 'f') {
        if (!isEnabled('focusToday')) return;
        e.preventDefault();
        setFocusToday((v) => !v);
        return;
      }

      if (e.shiftKey && (e.key === '?' || e.key === '/')) {
        if (!isEnabled('viewShortcuts')) return;
        e.preventDefault();
        setShortcutsModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    settings.shortcuts,
    setDailyPlanningOpen,
    setFocusToday,
    setSearchOpen,
    setSettingsOpen,
    setShortcutsModalOpen,
  ]);

  const mobileNavItems: {
    id: 'tasks' | 'brain' | 'timebox' | 'calendar';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'tasks', label: 'Tasks', icon: <ListTodo className="w-5 h-5" /> },
    { id: 'brain', label: 'Brain Dump', icon: <Brain className="w-5 h-5" /> },
    { id: 'timebox', label: 'Timebox', icon: <Clock className="w-5 h-5" /> },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
  ];

  return (
    <div className="h-[100dvh] flex flex-col bg-[#FAFAFA] dark:bg-[#121212] text-[#111827] dark:text-[#F3F4F6] overflow-hidden">
      <TopNav />

      {/* Desktop Workspace (md and above) */}
      <div className="hidden md:flex flex-1 min-h-0 overflow-hidden">
        <div
          className={`shrink-0 flex min-h-0 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            brainDumpOpen
              ? 'w-64 lg:w-72 opacity-100 translate-x-0'
              : 'w-0 opacity-0 -translate-x-4 pointer-events-none'
          }`}
          aria-hidden={!brainDumpOpen}
        >
          <BrainDumpSidebar />
        </div>

        <div
          key={view}
          className="flex-1 min-w-0 min-h-0 flex animate-tab-fade"
        >
          {view === 'tasks' ? (
            <>
              <KanbanBoard />
              <div
                className={`shrink-0 flex min-h-0 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  timeboxOpen
                    ? 'w-72 lg:w-80 opacity-100 translate-x-0'
                    : 'w-0 opacity-0 translate-x-4 pointer-events-none'
                }`}
                aria-hidden={!timeboxOpen}
              >
                <TimeboxPanel />
              </div>
            </>
          ) : (
            <CalendarView />
          )}
        </div>
      </div>

      {/* Mobile Single-Pane Workspace (< md) */}
      <div
        key={`mobile-${mobileTab}`}
        className="flex md:hidden flex-1 min-h-0 flex-col animate-tab-fade"
      >
        {mobileTab === 'tasks' && <KanbanBoard />}
        {mobileTab === 'brain' && <BrainDumpSidebar />}
        {mobileTab === 'timebox' && <TimeboxPanel />}
        {mobileTab === 'calendar' && <CalendarView />}
      </div>

      {/* Mobile Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden h-14 shrink-0 border-t border-[#E5E7EB] dark:border-[#2A2A2A] bg-white/95 dark:bg-[#161616]/95 backdrop-blur-md grid grid-cols-4 items-center px-1"
      >
        {mobileNavItems.map((item) => {
          const active = mobileTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMobileTab(item.id);
                if (item.id === 'calendar') setView('calendar');
                if (item.id === 'tasks') setView('tasks');
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 cursor-pointer ${
                active
                  ? 'text-[#7C3AED] dark:text-[#A78BFA]'
                  : 'text-[#6B7280] dark:text-[#9CA3AF]'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-medium leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <TaskDetailModal />
      <FloatingTimer />
      <SettingsModal />
      <QuickSearchModal />
      <ShortcutsModal />
      <PowerFeatureModals />
      <RecurringToast />
    </div>
  );
};

export default function App() {
  return (
    <PlannerProvider>
      <PlannerShell />
    </PlannerProvider>
  );
}
