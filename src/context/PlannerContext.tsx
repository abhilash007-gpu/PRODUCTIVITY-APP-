import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ActiveTimer,
  AppSettings,
  Label,
  RecurrenceRule,
  Subtask,
  Task,
  TaskList,
  TimeboxBlock,
  TimerSession,
  WorkspaceView,
} from '../types/planner';
import {
  DEFAULT_TODAY,
  addDays,
  parseDateKey,
  parseTimeOfDayToMinutes,
} from '../utils/dateUtils';

const STORAGE_KEY = 'cadence_ellie_planner_v1';

interface PersistedState {
  tasks: Task[];
  labels: Label[];
  lists: TaskList[];
  timeboxes: TimeboxBlock[];
  timerSessions: TimerSession[];
  settings: AppSettings;
}

const DEFAULT_LABELS: Label[] = [
  { id: 'lbl_work', name: 'Work', color: '#8B5CF6' },
  { id: 'lbl_health', name: 'Health', color: '#22C55E' },
  { id: 'lbl_learning', name: 'Learning', color: '#3B82F6' },
  { id: 'lbl_personal', name: 'Personal', color: '#F59E0B' },
  { id: 'lbl_focus', name: 'Focus', color: '#EC4899' },
];

const DEFAULT_LISTS: TaskList[] = [
  { id: 'brain_dump', name: 'Brain Dump' },
  { id: 'someday', name: 'Someday' },
  { id: 'projects', name: 'Projects' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  displayName: 'Alex Patel',
  email: 'ombeerpanchal0008@gmail.com',
  avatarDataUrl: null,
  theme: 'dark',
  sidebarMode: 'one',
  newTasksPosition: 'bottom',
  defaultEstimateMinutes: 0,
  detectLabelsInTitles: true,
  rollOverUnfinished: false,
  rollOverIncludeRecurring: false,
  shortcuts: [
    { id: 'search', label: 'Task search', keys: 'Ctrl + K', enabled: true },
    { id: 'focusToday', label: 'Show only today', keys: 'Shift + F', enabled: true },
    { id: 'viewShortcuts', label: 'View keyboard shortcuts', keys: 'Shift + /', enabled: true },
    { id: 'dailyPlanning', label: 'Go to daily planning', keys: 'Ctrl + Shift + P', enabled: true },
    { id: 'openSettings', label: 'Open settings', keys: 'Ctrl + ,', enabled: true },
  ],
  powerFeatures: {
    pomodoro: false,
    dailyPlanning: false,
    analytics: false,
    taskTemplates: false,
    attachments: false,
    emailForwarding: false,
    aiAssistant: false,
    mcpApi: false,
  },
  integrations: [
    { id: 'gcal', name: 'Google Calendar', category: 'calendar', connected: false },
    { id: 'apple', name: 'Apple Calendar', category: 'calendar', connected: false },
    { id: 'outlook', name: 'Outlook Calendar', category: 'calendar', connected: false },
    { id: 'slack', name: 'Slack', category: 'integration', connected: false },
    { id: 'notion', name: 'Notion', category: 'integration', connected: false },
    { id: 'todoist', name: 'Todoist', category: 'integration', connected: false },
  ],
};

function buildInitialTasks(): Task[] {
  const d0 = DEFAULT_TODAY;
  const d1 = addDays(d0, 1);
  const d2 = addDays(d0, 2);
  const d3 = addDays(d0, 3);
  const readSeries = 'series_read_book';

  return [
    {
      id: 't_brain_launch',
      title: 'launch my first app',
      completed: false,
      date: null,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'none' },
      notes: '',
      subtasks: [],
      order: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 't_today_water',
      title: 'drink water',
      completed: false,
      date: d0,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'none' },
      notes: '',
      subtasks: [],
      order: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 't_today_read',
      title: 'read book',
      completed: true,
      date: d0,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'daily' },
      seriesId: readSeries,
      notes: '',
      subtasks: [],
      order: 1,
      createdAt: new Date().toISOString(),
    },
    {
      id: 't_today_exercise',
      title: 'exercise',
      completed: true,
      date: d0,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'none' },
      notes: '',
      subtasks: [],
      order: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: 't_today_eat',
      title: 'eat clean',
      completed: true,
      date: d0,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'none' },
      notes: '',
      subtasks: [],
      order: 3,
      createdAt: new Date().toISOString(),
    },
    {
      id: 't_sat_read',
      title: 'read book',
      completed: false,
      date: d1,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'daily' },
      seriesId: readSeries,
      notes: '',
      subtasks: [],
      order: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 't_sun_read',
      title: 'read book',
      completed: false,
      date: d2,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'daily' },
      seriesId: readSeries,
      notes: '',
      subtasks: [],
      order: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 't_mon_read',
      title: 'read book',
      completed: false,
      date: d3,
      listId: 'brain_dump',
      estimatedMinutes: 0,
      actualSeconds: 0,
      labelId: null,
      recurrence: { frequency: 'daily' },
      seriesId: readSeries,
      notes: '',
      subtasks: [],
      order: 0,
      createdAt: new Date().toISOString(),
    },
  ];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.tasks) && Array.isArray(parsed.labels)) {
        return {
          tasks: parsed.tasks,
          labels: parsed.labels,
          lists: parsed.lists ?? DEFAULT_LISTS,
          timeboxes: parsed.timeboxes ?? [],
          timerSessions: parsed.timerSessions ?? [],
          settings: {
            ...DEFAULT_SETTINGS,
            ...(parsed.settings ?? {}),
            powerFeatures: {
              ...DEFAULT_SETTINGS.powerFeatures,
              ...(parsed.settings?.powerFeatures ?? {}),
            },
            shortcuts: parsed.settings?.shortcuts ?? DEFAULT_SETTINGS.shortcuts,
            integrations:
              parsed.settings?.integrations ?? DEFAULT_SETTINGS.integrations,
          },
        };
      }
    }
  } catch {
    // Fallback to defaults
  }

  return {
    tasks: buildInitialTasks(),
    labels: DEFAULT_LABELS,
    lists: DEFAULT_LISTS,
    timeboxes: [],
    timerSessions: [],
    settings: DEFAULT_SETTINGS,
  };
}

function matchesRecurrenceDate(
  startDate: string,
  candidateDate: string,
  rule: RecurrenceRule
): boolean {
  if (rule.frequency === 'none') return false;
  const start = parseDateKey(startDate);
  const cand = parseDateKey(candidateDate);
  const diffDays = Math.round(
    (cand.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) return false;

  switch (rule.frequency) {
    case 'daily':
      return true;
    case 'weekend': {
      const dow = cand.getDay();
      return dow === 0 || dow === 6;
    }
    case 'weekly':
      return diffDays % 7 === 0;
    case 'biweekly':
      return diffDays % 14 === 0;
    case 'monthly':
      return cand.getDate() === start.getDate();
    case 'yearly':
      return (
        cand.getDate() === start.getDate() &&
        cand.getMonth() === start.getMonth()
      );
    case 'custom': {
      const interval = Math.max(1, rule.interval ?? 1);
      if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
        const weekDiff = Math.floor(diffDays / 7);
        return (
          weekDiff % interval === 0 && rule.daysOfWeek.includes(cand.getDay())
        );
      }
      return diffDays % interval === 0;
    }
    default:
      return false;
  }
}

interface PlannerContextValue {
  todayKey: string;
  anchorDate: string;
  selectedTimeboxDate: string;
  activeListId: string;
  view: WorkspaceView;
  mobileTab: 'tasks' | 'brain' | 'timebox' | 'calendar';
  brainDumpOpen: boolean;
  timeboxOpen: boolean;
  focusToday: boolean;
  searchOpen: boolean;
  searchQuery: string;
  filterLabelId: string | null;
  filterStatus: 'all' | 'open' | 'completed';
  selectedTaskId: string | null;
  settingsOpen: boolean;
  shortcutsModalOpen: boolean;
  dailyPlanningOpen: boolean;
  analyticsOpen: boolean;
  recurringToastTask: Task | null;

  tasks: Task[];
  labels: Label[];
  lists: TaskList[];
  timeboxes: TimeboxBlock[];
  timerSessions: TimerSession[];
  settings: AppSettings;
  activeTimer: ActiveTimer | null;

  setAnchorDate: (date: string) => void;
  shiftAnchorDays: (delta: number) => void;
  goToToday: () => void;
  setSelectedTimeboxDate: (date: string) => void;
  shiftTimeboxDay: (delta: number) => void;
  setActiveListId: (id: string) => void;
  setView: (v: WorkspaceView) => void;
  setMobileTab: (tab: 'tasks' | 'brain' | 'timebox' | 'calendar') => void;
  setBrainDumpOpen: (v: boolean | ((p: boolean) => boolean)) => void;
  setTimeboxOpen: (v: boolean | ((p: boolean) => boolean)) => void;
  setFocusToday: (v: boolean | ((p: boolean) => boolean)) => void;
  setSearchOpen: (v: boolean) => void;
  setSearchQuery: (q: string) => void;
  setFilterLabelId: (id: string | null) => void;
  setFilterStatus: (s: 'all' | 'open' | 'completed') => void;
  setSelectedTaskId: (id: string | null) => void;
  setSettingsOpen: (v: boolean) => void;
  setShortcutsModalOpen: (v: boolean) => void;
  setDailyPlanningOpen: (v: boolean) => void;
  setAnalyticsOpen: (v: boolean) => void;
  dismissRecurringToast: () => void;

  addTask: (title: string, date: string | null, listId?: string) => Task;
  updateTask: (id: string, patch: Partial<Task>, triggerRecurringPrompt?: boolean) => void;
  toggleTaskCompleted: (id: string) => void;
  deleteTask: (id: string) => void;
  duplicateTask: (id: string) => void;
  moveTask: (taskId: string, targetDate: string | null, targetIndex?: number, listId?: string) => void;

  addSubtask: (taskId: string, title?: string) => void;
  updateSubtask: (taskId: string, subId: string, patch: Partial<Subtask>) => void;
  deleteSubtask: (taskId: string, subId: string) => void;
  duplicateSubtask: (taskId: string, subId: string) => void;
  reorderSubtasks: (taskId: string, fromIndex: number, toIndex: number) => void;

  setTaskRecurrence: (taskId: string, rule: RecurrenceRule) => void;
  stopTaskRecurrence: (taskId: string) => void;
  updateIncompleteInSeries: (sourceTask: Task) => void;
  deleteAllInSeries: (seriesId: string) => void;

  addTimeboxBlock: (block: Omit<TimeboxBlock, 'id'>) => void;
  updateTimeboxBlock: (id: string, patch: Partial<TimeboxBlock>) => void;
  deleteTimeboxBlock: (id: string) => void;

  startTimer: (taskId: string, mode?: 'stopwatch' | 'pomodoro') => void;
  stopTimer: () => void;

  addLabel: (name: string, color: string) => void;
  updateLabel: (id: string, patch: Partial<Label>) => void;
  deleteLabel: (id: string) => void;

  updateSettings: (patch: Partial<AppSettings>) => void;
  resetLocalData: () => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  const [anchorDate, setAnchorDate] = useState<string>(DEFAULT_TODAY);
  const [selectedTimeboxDate, setSelectedTimeboxDate] = useState<string>(DEFAULT_TODAY);
  const [activeListId, setActiveListId] = useState<string>('brain_dump');
  const [view, setView] = useState<WorkspaceView>('tasks');
  const [mobileTab, setMobileTab] = useState<'tasks' | 'brain' | 'timebox' | 'calendar'>('tasks');
  const [brainDumpOpen, setBrainDumpOpen] = useState(true);
  const [timeboxOpen, setTimeboxOpen] = useState(true);
  const [focusToday, setFocusToday] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLabelId, setFilterLabelId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'completed'>('all');

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [dailyPlanningOpen, setDailyPlanningOpen] = useState(false);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [recurringToastTask, setRecurringToastTask] = useState<Task | null>(null);

  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null);

  // Sync theme to <html class="dark">
  useEffect(() => {
    const applyTheme = () => {
      const t = state.settings.theme;
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = t === 'dark' || (t === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', isDark);
    };
    applyTheme();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [state.settings.theme]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Roll over unfinished tasks when enabled
  useEffect(() => {
    if (!state.settings.rollOverUnfinished) return;
    setState((prev) => {
      let changed = false;
      const nextTasks = prev.tasks.map((t) => {
        if (
          t.date &&
          t.date < DEFAULT_TODAY &&
          !t.completed &&
          (prev.settings.rollOverIncludeRecurring || t.recurrence.frequency === 'none')
        ) {
          changed = true;
          return { ...t, date: DEFAULT_TODAY };
        }
        return t;
      });
      return changed ? { ...prev, tasks: nextTasks } : prev;
    });
  }, [state.settings.rollOverUnfinished, state.settings.rollOverIncludeRecurring]);

  // Live active timer tick
  useEffect(() => {
    if (!activeTimer) return;
    const id = window.setInterval(() => {
      setActiveTimer((prev) => {
        if (!prev) return null;
        return { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimer !== null]);

  const stopTimer = useCallback(() => {
    setActiveTimer((curr) => {
      if (!curr) return null;
      if (curr.elapsedSeconds > 0) {
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === curr.taskId
              ? { ...t, actualSeconds: t.actualSeconds + curr.elapsedSeconds }
              : t
          ),
          timerSessions: [
            ...prev.timerSessions,
            {
              id: `sess_${Date.now()}`,
              taskId: curr.taskId,
              startedAt: new Date(curr.startedAtMs).toISOString(),
              durationSeconds: curr.elapsedSeconds,
            },
          ],
        }));
      }
      return null;
    });
  }, []);

  const startTimer = useCallback(
    (taskId: string, mode: 'stopwatch' | 'pomodoro' = 'stopwatch') => {
      if (activeTimer?.taskId === taskId) {
        stopTimer();
        return;
      }
      if (activeTimer) {
        stopTimer();
      }
      setActiveTimer({
        taskId,
        startedAtMs: Date.now(),
        elapsedSeconds: 0,
        mode,
        pomodoroTargetSeconds: 25 * 60,
      });
    },
    [activeTimer, stopTimer]
  );

  const shiftAnchorDays = useCallback((delta: number) => {
    setAnchorDate((d) => addDays(d, delta));
    setSelectedTimeboxDate((d) => addDays(d, delta));
  }, []);

  const goToToday = useCallback(() => {
    setAnchorDate(DEFAULT_TODAY);
    setSelectedTimeboxDate(DEFAULT_TODAY);
  }, []);

  const shiftTimeboxDay = useCallback((delta: number) => {
    setSelectedTimeboxDate((d) => addDays(d, delta));
  }, []);

  const addTask = useCallback(
    (title: string, date: string | null, listId = 'brain_dump'): Task => {
      const trimmed = title.trim();
      let detectedLabelId: string | null = null;
      if (state.settings.detectLabelsInTitles) {
        const lower = trimmed.toLowerCase();
        const found = state.labels.find((l) =>
          lower.includes(l.name.toLowerCase())
        );
        if (found) detectedLabelId = found.id;
      }

      const sameBucket = state.tasks.filter((t) =>
        date === null ? t.date === null && t.listId === listId : t.date === date
      );

      const newTask: Task = {
        id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        completed: false,
        date,
        listId,
        estimatedMinutes: state.settings.defaultEstimateMinutes,
        actualSeconds: 0,
        labelId: detectedLabelId,
        recurrence: { frequency: 'none' },
        seriesId: null,
        notes: '',
        subtasks: [],
        order:
          state.settings.newTasksPosition === 'top'
            ? (sameBucket.reduce((m, t) => Math.min(m, t.order), 0) - 1)
            : (sameBucket.reduce((m, t) => Math.max(m, t.order), -1) + 1),
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        tasks:
          prev.settings.newTasksPosition === 'top'
            ? [newTask, ...prev.tasks]
            : [...prev.tasks, newTask],
      }));
      return newTask;
    },
    [state.labels, state.settings, state.tasks]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>, triggerRecurringPrompt = true) => {
      let updatedForToast: Task | null = null;
      setState((prev) => {
        const nextTasks = prev.tasks.map((t) => {
          if (t.id !== id) return t;
          const next: Task = { ...t, ...patch };
          if (patch.date === null) {
            next.recurrence = { frequency: 'none' };
            next.seriesId = null;
          }
          if (
            triggerRecurringPrompt &&
            t.recurrence.frequency !== 'none' &&
            t.seriesId &&
            (patch.title !== undefined ||
              patch.estimatedMinutes !== undefined ||
              patch.labelId !== undefined ||
              patch.notes !== undefined)
          ) {
            updatedForToast = next;
          }
          return next;
        });
        return { ...prev, tasks: nextTasks };
      });
      if (updatedForToast) {
        setRecurringToastTask(updatedForToast);
      }
    },
    []
  );

  const toggleTaskCompleted = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      if (activeTimer?.taskId === id) {
        stopTimer();
      }
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
        timeboxes: prev.timeboxes.filter((b) => b.taskId !== id),
      }));
      if (selectedTaskId === id) setSelectedTaskId(null);
    },
    [activeTimer, selectedTaskId, stopTimer]
  );

  const duplicateTask = useCallback((id: string) => {
    setState((prev) => {
      const orig = prev.tasks.find((t) => t.id === id);
      if (!orig) return prev;
      const copy: Task = {
        ...orig,
        id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: `${orig.title} (copy)`,
        completed: false,
        seriesId: null,
        recurrence: { frequency: 'none' },
        subtasks: orig.subtasks.map((s, idx) => ({
          ...s,
          id: `st_${Date.now()}_${idx}`,
        })),
        order: orig.order + 1,
        createdAt: new Date().toISOString(),
      };
      return { ...prev, tasks: [...prev.tasks, copy] };
    });
  }, []);

  const moveTask = useCallback(
    (
      taskId: string,
      targetDate: string | null,
      targetIndex?: number,
      listId = 'brain_dump'
    ) => {
      setState((prev) => {
        const moving = prev.tasks.find((t) => t.id === taskId);
        if (!moving) return prev;

        const remaining = prev.tasks.filter((t) => t.id !== taskId);
        const updatedMoving: Task = {
          ...moving,
          date: targetDate,
          listId: targetDate === null ? listId : moving.listId,
          recurrence:
            targetDate === null ? { frequency: 'none' } : moving.recurrence,
          seriesId: targetDate === null ? null : moving.seriesId,
        };

        const bucket = remaining
          .filter((t) =>
            targetDate === null
              ? t.date === null && t.listId === listId
              : t.date === targetDate
          )
          .sort((a, b) => a.order - b.order);

        const insertAt =
          targetIndex !== undefined
            ? Math.max(0, Math.min(bucket.length, targetIndex))
            : bucket.length;

        bucket.splice(insertAt, 0, updatedMoving);

        const reindexedMap = new Map<string, Task>();
        bucket.forEach((t, idx) => {
          reindexedMap.set(t.id, { ...t, order: idx });
        });

        return {
          ...prev,
          tasks: [
            ...remaining.filter((t) => !reindexedMap.has(t.id)),
            ...Array.from(reindexedMap.values()),
          ],
        };
      });
    },
    []
  );

  const addSubtask = useCallback((taskId: string, title = '') => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subtasks: [
                ...t.subtasks,
                {
                  id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                  title,
                  completed: false,
                },
              ],
            }
          : t
      ),
    }));
  }, []);

  const updateSubtask = useCallback(
    (taskId: string, subId: string, patch: Partial<Subtask>) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: t.subtasks.map((s) =>
                  s.id === subId ? { ...s, ...patch } : s
                ),
              }
            : t
        ),
      }));
    },
    []
  );

  const deleteSubtask = useCallback((taskId: string, subId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subId) }
          : t
      ),
    }));
  }, []);

  const duplicateSubtask = useCallback((taskId: string, subId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const idx = t.subtasks.findIndex((s) => s.id === subId);
        if (idx === -1) return t;
        const copy: Subtask = {
          ...t.subtasks[idx],
          id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        };
        const next = [...t.subtasks];
        next.splice(idx + 1, 0, copy);
        return { ...t, subtasks: next };
      }),
    }));
  }, []);

  const reorderSubtasks = useCallback(
    (taskId: string, fromIndex: number, toIndex: number) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const next = [...t.subtasks];
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          return { ...t, subtasks: next };
        }),
      }));
    },
    []
  );

  const setTaskRecurrence = useCallback((taskId: string, rule: RecurrenceRule) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target || !target.date) return prev;

      const seriesId = target.seriesId ?? `series_${Date.now()}`;
      const baseDate = target.date;

      // Remove existing future incomplete generated instances of this series
      const keptTasks = prev.tasks
        .filter(
          (t) =>
            !(
              t.id !== taskId &&
              t.seriesId === seriesId &&
              t.date &&
              t.date > baseDate &&
              !t.completed
            )
        )
        .map((t) =>
          t.id === taskId ? { ...t, recurrence: rule, seriesId } : t
        );

      let nextTimeboxes = [...prev.timeboxes];
      const generatedTasks: Task[] = [];
      const horizonDays = 21;

      if (rule.frequency !== 'none') {
        if (rule.timeOfDay) {
          const startMin = parseTimeOfDayToMinutes(rule.timeOfDay);
          const lbl = prev.labels.find((l) => l.id === target.labelId);
          const hasBlock = nextTimeboxes.some(
            (b) => b.taskId === target.id && b.date === baseDate
          );
          if (!hasBlock) {
            nextTimeboxes.push({
              id: `tb_${Date.now()}_0`,
              taskId: target.id,
              title: target.title,
              date: baseDate,
              startMinutes: startMin,
              durationMinutes:
                rule.durationMinutes || target.estimatedMinutes || 30,
              color: lbl?.color ?? '#8B5CF6',
              completed: target.completed,
            });
          }
        }

        for (let i = 1; i <= horizonDays; i++) {
          const candDate = addDays(baseDate, i);
          if (matchesRecurrenceDate(baseDate, candDate, rule)) {
            const exists = keptTasks.some(
              (t) => t.seriesId === seriesId && t.date === candDate
            );
            if (!exists) {
              const newId = `t_${Date.now()}_${i}_${Math.random()
                .toString(36)
                .slice(2, 5)}`;
              generatedTasks.push({
                ...target,
                id: newId,
                date: candDate,
                completed: false,
                actualSeconds: 0,
                recurrence: rule,
                seriesId,
                subtasks: target.subtasks.map((s, idx) => ({
                  ...s,
                  id: `st_${newId}_${idx}`,
                  completed: false,
                })),
              });
              if (rule.timeOfDay) {
                const startMin = parseTimeOfDayToMinutes(rule.timeOfDay);
                const lbl = prev.labels.find((l) => l.id === target.labelId);
                nextTimeboxes.push({
                  id: `tb_${Date.now()}_${i}`,
                  taskId: newId,
                  title: target.title,
                  date: candDate,
                  startMinutes: startMin,
                  durationMinutes:
                    rule.durationMinutes || target.estimatedMinutes || 30,
                  color: lbl?.color ?? '#8B5CF6',
                  completed: false,
                });
              }
            }
          }
        }
      }

      return {
        ...prev,
        tasks: [...keptTasks, ...generatedTasks],
        timeboxes: nextTimeboxes,
      };
    });
  }, []);

  const stopTaskRecurrence = useCallback((taskId: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const sid = target.seriesId;
      return {
        ...prev,
        tasks: prev.tasks
          .filter(
            (t) =>
              !(
                sid &&
                t.seriesId === sid &&
                t.id !== taskId &&
                !t.completed &&
                t.date &&
                target.date &&
                t.date > target.date
              )
          )
          .map((t) =>
            t.id === taskId
              ? { ...t, recurrence: { frequency: 'none' }, seriesId: null }
              : t
          ),
      };
    });
  }, []);

  const updateIncompleteInSeries = useCallback((sourceTask: Task) => {
    if (!sourceTask.seriesId) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (
          t.seriesId === sourceTask.seriesId &&
          !t.completed &&
          t.id !== sourceTask.id
        ) {
          return {
            ...t,
            title: sourceTask.title,
            estimatedMinutes: sourceTask.estimatedMinutes,
            labelId: sourceTask.labelId,
            notes: sourceTask.notes,
          };
        }
        return t;
      }),
    }));
    setRecurringToastTask(null);
  }, []);

  const deleteAllInSeries = useCallback(
    (seriesId: string) => {
      setState((prev) => {
        const idsToDelete = new Set(
          prev.tasks.filter((t) => t.seriesId === seriesId).map((t) => t.id)
        );
        if (activeTimer && idsToDelete.has(activeTimer.taskId)) {
          stopTimer();
        }
        return {
          ...prev,
          tasks: prev.tasks.filter((t) => t.seriesId !== seriesId),
          timeboxes: prev.timeboxes.filter(
            (b) => !b.taskId || !idsToDelete.has(b.taskId)
          ),
        };
      });
      setSelectedTaskId(null);
    },
    [activeTimer, stopTimer]
  );

  const addTimeboxBlock = useCallback((block: Omit<TimeboxBlock, 'id'>) => {
    setState((prev) => ({
      ...prev,
      timeboxes: [
        ...prev.timeboxes,
        {
          ...block,
          id: `tb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        },
      ],
    }));
  }, []);

  const updateTimeboxBlock = useCallback(
    (id: string, patch: Partial<TimeboxBlock>) => {
      setState((prev) => ({
        ...prev,
        timeboxes: prev.timeboxes.map((b) =>
          b.id === id ? { ...b, ...patch } : b
        ),
      }));
    },
    []
  );

  const deleteTimeboxBlock = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      timeboxes: prev.timeboxes.filter((b) => b.id !== id),
    }));
  }, []);

  const addLabel = useCallback((name: string, color: string) => {
    if (!name.trim()) return;
    setState((prev) => ({
      ...prev,
      labels: [
        ...prev.labels,
        { id: `lbl_${Date.now()}`, name: name.trim(), color },
      ],
    }));
  }, []);

  const updateLabel = useCallback((id: string, patch: Partial<Label>) => {
    setState((prev) => ({
      ...prev,
      labels: prev.labels.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }, []);

  const deleteLabel = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      labels: prev.labels.filter((l) => l.id !== id),
      tasks: prev.tasks.map((t) =>
        t.labelId === id ? { ...t, labelId: null } : t
      ),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetLocalData = useCallback(() => {
    stopTimer();
    localStorage.removeItem(STORAGE_KEY);
    setState({
      tasks: buildInitialTasks(),
      labels: DEFAULT_LABELS,
      lists: DEFAULT_LISTS,
      timeboxes: [],
      timerSessions: [],
      settings: DEFAULT_SETTINGS,
    });
    setAnchorDate(DEFAULT_TODAY);
    setSelectedTimeboxDate(DEFAULT_TODAY);
    setSelectedTaskId(null);
  }, [stopTimer]);

  const value = useMemo<PlannerContextValue>(
    () => ({
      todayKey: DEFAULT_TODAY,
      anchorDate,
      selectedTimeboxDate,
      activeListId,
      view,
      mobileTab,
      brainDumpOpen,
      timeboxOpen,
      focusToday,
      searchOpen,
      searchQuery,
      filterLabelId,
      filterStatus,
      selectedTaskId,
      settingsOpen,
      shortcutsModalOpen,
      dailyPlanningOpen,
      analyticsOpen,
      recurringToastTask,

      tasks: state.tasks,
      labels: state.labels,
      lists: state.lists,
      timeboxes: state.timeboxes,
      timerSessions: state.timerSessions,
      settings: state.settings,
      activeTimer,

      setAnchorDate,
      shiftAnchorDays,
      goToToday,
      setSelectedTimeboxDate,
      shiftTimeboxDay,
      setActiveListId,
      setView,
      setMobileTab,
      setBrainDumpOpen,
      setTimeboxOpen,
      setFocusToday,
      setSearchOpen,
      setSearchQuery,
      setFilterLabelId,
      setFilterStatus,
      setSelectedTaskId,
      setSettingsOpen,
      setShortcutsModalOpen,
      setDailyPlanningOpen,
      setAnalyticsOpen,
      dismissRecurringToast: () => setRecurringToastTask(null),

      addTask,
      updateTask,
      toggleTaskCompleted,
      deleteTask,
      duplicateTask,
      moveTask,

      addSubtask,
      updateSubtask,
      deleteSubtask,
      duplicateSubtask,
      reorderSubtasks,

      setTaskRecurrence,
      stopTaskRecurrence,
      updateIncompleteInSeries,
      deleteAllInSeries,

      addTimeboxBlock,
      updateTimeboxBlock,
      deleteTimeboxBlock,

      startTimer,
      stopTimer,

      addLabel,
      updateLabel,
      deleteLabel,

      updateSettings,
      resetLocalData,
    }),
    [
      activeListId,
      activeTimer,
      addLabel,
      addSubtask,
      addTask,
      addTimeboxBlock,
      analyticsOpen,
      anchorDate,
      brainDumpOpen,
      dailyPlanningOpen,
      deleteAllInSeries,
      deleteLabel,
      deleteSubtask,
      deleteTask,
      deleteTimeboxBlock,
      duplicateSubtask,
      duplicateTask,
      filterLabelId,
      filterStatus,
      focusToday,
      goToToday,
      moveTask,
      recurringToastTask,
      reorderSubtasks,
      resetLocalData,
      searchOpen,
      searchQuery,
      selectedTaskId,
      selectedTimeboxDate,
      settingsOpen,
      shiftAnchorDays,
      shiftTimeboxDay,
      shortcutsModalOpen,
      startTimer,
      state,
      stopTaskRecurrence,
      stopTimer,
      timeboxOpen,
      toggleTaskCompleted,
      updateIncompleteInSeries,
      updateLabel,
      updateSettings,
      updateSubtask,
      updateTask,
      updateTimeboxBlock,
      view,
      mobileTab,
    ]
  );

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
};

export function usePlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used within PlannerProvider');
  return ctx;
}
