export type RecurrenceFrequency =
  | 'none'
  | 'daily'
  | 'weekend'
  | 'weekly'
  | 'biweekly'
  | 'monthly'
  | 'yearly'
  | 'custom';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval?: number;
  daysOfWeek?: number[]; // 0 = Sun .. 6 = Sat
  timeOfDay?: string | null; // e.g., "09:00"
  durationMinutes?: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  date: string | null; // YYYY-MM-DD or null when in a list / Brain Dump
  listId: string; // 'brain_dump' or custom list id when date === null
  estimatedMinutes: number;
  actualSeconds: number;
  labelId: string | null;
  recurrence: RecurrenceRule;
  seriesId?: string | null;
  notes: string;
  subtasks: Subtask[];
  order: number;
  createdAt: string;
}

export interface TaskList {
  id: string;
  name: string;
}

export interface TimeboxBlock {
  id: string;
  taskId: string | null;
  title: string;
  date: string; // YYYY-MM-DD
  startMinutes: number; // -1 for All Day, or 0..1425 (minutes from midnight)
  durationMinutes: number;
  color: string;
  completed?: boolean;
}

export interface TimerSession {
  id: string;
  taskId: string;
  startedAt: string;
  durationSeconds: number;
}

export interface ShortcutConfig {
  id: 'search' | 'focusToday' | 'viewShortcuts' | 'dailyPlanning' | 'openSettings';
  label: string;
  keys: string;
  enabled: boolean;
}

export interface PowerFeatures {
  pomodoro: boolean;
  dailyPlanning: boolean;
  analytics: boolean;
  taskTemplates: boolean;
  attachments: boolean;
  emailForwarding: boolean;
  aiAssistant: boolean;
  mcpApi: boolean;
}

export interface IntegrationState {
  id: string;
  name: string;
  category: 'calendar' | 'integration';
  connected: boolean;
  accountEmail?: string;
}

export interface AppSettings {
  displayName: string;
  email: string;
  avatarDataUrl: string | null;
  theme: 'system' | 'light' | 'dark';
  sidebarMode: 'one' | 'all';
  newTasksPosition: 'top' | 'bottom';
  defaultEstimateMinutes: number;
  detectLabelsInTitles: boolean;
  rollOverUnfinished: boolean;
  rollOverIncludeRecurring: boolean;
  shortcuts: ShortcutConfig[];
  powerFeatures: PowerFeatures;
  integrations: IntegrationState[];
}

export interface ActiveTimer {
  taskId: string;
  startedAtMs: number;
  elapsedSeconds: number;
  mode: 'stopwatch' | 'pomodoro';
  pomodoroTargetSeconds: number;
}

export type WorkspaceView = 'tasks' | 'calendar';
