import React, { useState } from 'react';
import {
  Calendar,
  CloudDownload,
  Download,
  Keyboard,
  Layers,
  LifeBuoy,
  LogOut,
  Menu,
  PieChart,
  Plus,
  RotateCcw,
  Settings,
  Smartphone,
  Sparkles,
  Tag,
  Trash2,
  User,
  X,
  Zap,
} from 'lucide-react';
import { DEFAULT_SETTINGS, usePlanner } from '../context/PlannerContext';
import { PowerFeatures } from '../types/planner';
import { formatDurationBadge } from '../utils/dateUtils';

type SettingsTab =
  | 'account'
  | 'subscription'
  | 'general'
  | 'shortcuts'
  | 'integrations'
  | 'labels'
  | 'power'
  | 'analytics'
  | 'help'
  | 'apps'
  | 'data';

const LABEL_SWATCHES = [
  '#8B5CF6',
  '#22C55E',
  '#3B82F6',
  '#F59E0B',
  '#EC4899',
  '#EF4444',
];

const POWER_FEATURE_META: {
  key: keyof PowerFeatures;
  title: string;
  desc: string;
}[] = [
  {
    key: 'pomodoro',
    title: 'Pomodoro Timer',
    desc: 'Unlock 25-minute focus countdown mode in tasks and the floating timer.',
  },
  {
    key: 'dailyPlanning',
    title: 'Daily Planning',
    desc: 'Enable guided morning planning view (Ctrl + Shift + P).',
  },
  {
    key: 'analytics',
    title: 'Analytics',
    desc: 'View estimated vs. actual time insights across your labels and days.',
  },
  {
    key: 'taskTemplates',
    title: 'Task Templates',
    desc: 'Save reusable task checklists for recurring workflows.',
  },
  {
    key: 'attachments',
    title: 'Attachments',
    desc: 'Attach reference links and files to task notes.',
  },
  {
    key: 'emailForwarding',
    title: 'Email Forwarding',
    desc: 'Send emails directly into your Brain Dump backlog.',
  },
  {
    key: 'aiAssistant',
    title: 'AI Assistant',
    desc: 'Smart task duration estimation and daily schedule suggestions.',
  },
  {
    key: 'mcpApi',
    title: 'MCP / API Access',
    desc: 'Expose local planner state to external automation scripts.',
  },
];

const TAB_TITLES: Record<SettingsTab, string> = {
  account: 'Account Settings',
  subscription: 'Subscription',
  general: 'General settings',
  shortcuts: 'Keyboard Shortcuts',
  integrations: 'Calendar accounts',
  labels: 'Labels',
  power: 'Toggle power features',
  analytics: 'Analytics',
  help: 'Help & Support',
  apps: 'Download apps',
  data: 'Account Data',
};

const SettingsModalContent: React.FC = () => {
  const {
    setSettingsOpen,
    settings,
    updateSettings,
    resetLocalData,
    labels,
    addLabel,
    updateLabel,
    deleteLabel,
    tasks,
    timeboxes,
  } = usePlanner();

  const [tab, setTab] = useState<SettingsTab>('account');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState(LABEL_SWATCHES[0]);
  const [connectModalItem, setConnectModalItem] = useState<string | null>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSettings({ avatarDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectTab = (nextTab: SettingsTab) => {
    setTab(nextTab);
    setMobileDrawerOpen(false);
    setConfirmLogout(false);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      tasks,
      labels,
      timeboxes,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cadence-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const userSettingsItems: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'account', label: 'Account Settings', icon: <User className="w-4 h-4" /> },
    { id: 'subscription', label: 'Subscription', icon: <Sparkles className="w-4 h-4" /> },
  ];

  const appSettingsItems: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: 'General settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: <Keyboard className="w-4 h-4" /> },
    { id: 'integrations', label: 'Calendar accounts', icon: <Calendar className="w-4 h-4" /> },
    { id: 'labels', label: 'Labels', icon: <Tag className="w-4 h-4" /> },
  ];

  const powerFeatureItems: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'power', label: 'Toggle power features', icon: <Zap className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <PieChart className="w-4 h-4" /> },
  ];

  const utilityItems: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'help', label: 'Help & Support', icon: <LifeBuoy className="w-4 h-4" /> },
    { id: 'apps', label: 'Download apps', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'data', label: 'Account Data', icon: <CloudDownload className="w-4 h-4" /> },
  ];

  const renderNavButton = (item: {
    id: SettingsTab;
    label: string;
    icon: React.ReactNode;
  }) => {
    const active = tab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelectTab(item.id)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer text-left ${
          active
            ? 'bg-[#F3F4F6] dark:bg-[#262626] font-semibold text-[#111827] dark:text-[#F3F4F6]'
            : 'font-medium text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F4F6]/70 dark:hover:bg-[#1E1E1E]'
        }`}
      >
        <span
          className={
            active
              ? 'text-[#111827] dark:text-[#F3F4F6] shrink-0'
              : 'text-[#9CA3AF] dark:text-[#6B7280] shrink-0'
          }
        >
          {item.icon}
        </span>
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* User Identity Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="text-[15px] font-semibold text-[#1E293B] dark:text-[#F3F4F6] truncate">
          {settings.displayName}
        </div>
        <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate mt-0.5">
          {settings.email}
        </div>
      </div>

      {/* Scrollable Vertical Menu */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-3">
        <div className="px-2.5 pt-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
          USER SETTINGS
        </div>
        <div className="flex flex-col gap-0.5">
          {userSettingsItems.map(renderNavButton)}
        </div>

        <div className="my-2.5 mx-2 border-t border-[#E5E7EB] dark:border-[#2A2A2A]" />

        <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
          APP SETTINGS
        </div>
        <div className="flex flex-col gap-0.5">
          {appSettingsItems.map(renderNavButton)}
        </div>

        <div className="my-2.5 mx-2 border-t border-[#E5E7EB] dark:border-[#2A2A2A]" />

        <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
          POWER FEATURES
        </div>
        <div className="flex flex-col gap-0.5">
          {powerFeatureItems.map(renderNavButton)}
        </div>

        <div className="my-2.5 mx-2 border-t border-[#E5E7EB] dark:border-[#2A2A2A]" />

        <div className="flex flex-col gap-0.5">
          {utilityItems.map(renderNavButton)}
        </div>

        <div className="my-2.5 mx-2 border-t border-[#E5E7EB] dark:border-[#2A2A2A]" />

        <button
          type="button"
          onClick={() => setConfirmLogout((v) => !v)}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#8B5CF6]/10 transition-colors cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Log out</span>
        </button>

        {confirmLogout && (
          <div className="mt-2 mx-1 p-2.5 rounded-xl bg-[#FAFAFA] dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-2 text-[11px]">
            <span className="text-[#6B7280] dark:text-[#9CA3AF]">
              Close settings and exit local workspace session?
            </span>
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="px-2 py-1 rounded-lg border border-[#E5E7EB] dark:border-[#2A2A2A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="px-2.5 py-1 rounded-lg bg-[#7C3AED] text-white font-medium cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Analytics derived values
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalEstMinutes = tasks.reduce((s, t) => s + t.estimatedMinutes, 0);
  const totalActualMinutes = Math.floor(
    tasks.reduce((s, t) => s + t.actualSeconds, 0) / 60
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-2 md:p-4 animate-backdrop-fade"
      onClick={() => setSettingsOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl h-[92dvh] md:h-[82vh] rounded-2xl bg-white dark:bg-[#1E1E1E] border border-[#E5E7EB] dark:border-[#2A2A2A] shadow-2xl flex flex-row overflow-hidden animate-modal-in"
      >
        {/* Desktop Persistent Left Vertical Sidebar */}
        <aside className="hidden md:flex w-64 shrink-0 border-r border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#161616] flex-col">
          {sidebarContent}
        </aside>

        {/* Mobile Floating Vertical Drawer (smooth slide-in/out over dimmed content) */}
        <div
          className={`md:hidden absolute inset-0 z-20 flex p-2.5 transition-all duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileDrawerOpen
              ? 'bg-black/35 opacity-100 pointer-events-auto'
              : 'bg-black/0 opacity-0 pointer-events-none'
          }`}
          aria-hidden={!mobileDrawerOpen}
          onClick={() => setMobileDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className={`w-[78%] max-w-[300px] h-full rounded-2xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] shadow-2xl flex flex-col overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              mobileDrawerOpen ? 'translate-x-0' : '-translate-x-[110%]'
            }`}
          >
            {sidebarContent}
          </aside>
        </div>

        {/* Right Content Column */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#FAFAFA] dark:bg-[#1E1E1E]">
          <div className="px-4 md:px-6 py-3.5 md:py-4 border-b border-[#E5E7EB] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open settings menu"
                className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A] transition-colors duration-300 cursor-pointer shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>
              <h2 className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6] truncate">
                {TAB_TITLES[tab]}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              aria-label="Close settings"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A] transition-colors duration-300 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            key={tab}
            className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-5 text-xs animate-tab-fade"
          >
            {tab === 'account' && (
              <>
                <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-base font-bold text-[#7C3AED] dark:text-[#C4B5FD] overflow-hidden shrink-0">
                    {settings.avatarDataUrl ? (
                      <img
                        src={settings.avatarDataUrl}
                        alt={settings.displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      settings.displayName
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="px-3 py-1.5 rounded-lg bg-[#F3F4F6] dark:bg-[#262626] hover:bg-[#E5E7EB] dark:hover:bg-[#323232] text-xs font-medium cursor-pointer w-fit">
                      Upload avatar
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                    {settings.avatarDataUrl && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ avatarDataUrl: null })}
                        className="text-[11px] text-[#6B7280] hover:text-[#EF4444] text-left cursor-pointer"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={settings.displayName}
                      onChange={(e) =>
                        updateSettings({ displayName: e.target.value })
                      }
                      className="rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-3 py-2 text-xs focus:outline-none focus:border-[#8B5CF6]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      Email
                    </label>
                    <div className="rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-3 py-2 text-[#6B7280] dark:text-[#9CA3AF]">
                      {settings.email}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                      App Version
                    </span>
                    <span className="font-mono text-[#111827] dark:text-[#F3F4F6]">
                      1.0.0
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                        Reset local data
                      </div>
                      <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                        Clears localStorage and restores default workspace items.
                      </div>
                    </div>
                    {confirmReset ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A2A2A] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resetLocalData();
                            setConfirmReset(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#EF4444] text-white font-semibold cursor-pointer"
                        >
                          Confirm Reset
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="px-3 py-1.5 rounded-lg border border-[#EF4444]/40 text-[#EF4444] hover:bg-[#EF4444]/10 font-medium cursor-pointer"
                      >
                        Reset local data
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {tab === 'subscription' && (
              <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#111827] dark:text-[#F3F4F6]">
                      Local Workspace Plan
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                      All tasks, labels, timers, and timeboxes are saved locally on your device.
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#8B5CF6]/15 text-[#7C3AED] dark:text-[#C4B5FD] font-semibold">
                    Active
                  </span>
                </div>
              </div>
            )}

            {tab === 'general' && (
              <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">Theme</div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Switch between System, Light, and Dark modes
                    </div>
                  </div>
                  <select
                    value={settings.theme}
                    onChange={(e) =>
                      updateSettings({
                        theme: e.target.value as 'system' | 'light' | 'dark',
                      })
                    }
                    className="rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-2.5 py-1.5"
                  >
                    <option value="system">System</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">Sidebar</div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Show one Brain Dump list or switch between all lists
                    </div>
                  </div>
                  <select
                    value={settings.sidebarMode}
                    onChange={(e) =>
                      updateSettings({
                        sidebarMode: e.target.value as 'one' | 'all',
                      })
                    }
                    className="rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-2.5 py-1.5"
                  >
                    <option value="one">One list</option>
                    <option value="all">All lists</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">New tasks go to</div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Placement when adding tasks inline
                    </div>
                  </div>
                  <select
                    value={settings.newTasksPosition}
                    onChange={(e) =>
                      updateSettings({
                        newTasksPosition: e.target.value as 'top' | 'bottom',
                      })
                    }
                    className="rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-2.5 py-1.5"
                  >
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">Default estimate</div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Applied automatically to newly created tasks
                    </div>
                  </div>
                  <select
                    value={settings.defaultEstimateMinutes}
                    onChange={(e) =>
                      updateSettings({
                        defaultEstimateMinutes: Number(e.target.value),
                      })
                    }
                    className="rounded-lg bg-[#FAFAFA] dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-2.5 py-1.5"
                  >
                    <option value={0}>None</option>
                    <option value={15}>15m</option>
                    <option value={30}>30m</option>
                    <option value={60}>1h</option>
                  </select>
                </div>

                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <div className="font-medium">Detect labels in titles</div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Auto-tag tasks when typing a matching label name
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.detectLabelsInTitles}
                    onChange={(e) =>
                      updateSettings({ detectLabelsInTitles: e.target.checked })
                    }
                    className="accent-[#8B5CF6] w-4 h-4 shrink-0"
                  />
                </label>

                <div className="border-t border-[#E5E7EB] dark:border-[#2A2A2A] pt-4 flex flex-col gap-3">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <div className="font-medium">Roll over unfinished tasks</div>
                      <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                        Automatically move incomplete past tasks to Today
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.rollOverUnfinished}
                      onChange={(e) =>
                        updateSettings({ rollOverUnfinished: e.target.checked })
                      }
                      className="accent-[#8B5CF6] w-4 h-4 shrink-0"
                    />
                  </label>

                  {settings.rollOverUnfinished && (
                    <label className="flex items-center justify-between pl-4 cursor-pointer">
                      <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                        Include recurring tasks
                      </span>
                      <input
                        type="checkbox"
                        checked={settings.rollOverIncludeRecurring}
                        onChange={(e) =>
                          updateSettings({
                            rollOverIncludeRecurring: e.target.checked,
                          })
                        }
                        className="accent-[#8B5CF6] w-4 h-4 shrink-0"
                      />
                    </label>
                  )}
                </div>
              </div>
            )}

            {tab === 'shortcuts' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                    Toggle global keyboard shortcuts
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({ shortcuts: DEFAULT_SETTINGS.shortcuts })
                    }
                    className="inline-flex items-center gap-1 text-[11px] text-[#7C3AED] dark:text-[#A78BFA] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset defaults</span>
                  </button>
                </div>

                {settings.shortcuts.map((sc) => (
                  <div
                    key={sc.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]"
                  >
                    <span className="font-medium">{sc.label}</span>
                    <div className="flex items-center gap-3">
                      <kbd className="px-2 py-0.5 rounded bg-[#FAFAFA] dark:bg-[#262626] border border-[#E5E7EB] dark:border-[#3A3A3A] font-mono text-[11px]">
                        {sc.keys}
                      </kbd>
                      <input
                        type="checkbox"
                        checked={sc.enabled}
                        onChange={(e) =>
                          updateSettings({
                            shortcuts: settings.shortcuts.map((item) =>
                              item.id === sc.id
                                ? { ...item, enabled: e.target.checked }
                                : item
                            ),
                          })
                        }
                        className="accent-[#8B5CF6] w-4 h-4"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'labels' && (
              <div className="flex flex-col gap-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addLabel(newLabelName, newLabelColor);
                    setNewLabelName('');
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    value={newLabelName}
                    onChange={(e) => setNewLabelName(e.target.value)}
                    placeholder="New label name..."
                    className="flex-1 min-w-[140px] rounded-lg bg-white dark:bg-[#121212] border border-[#E5E7EB] dark:border-[#2A2A2A] px-3 py-1.5 text-xs focus:outline-none focus:border-[#8B5CF6]"
                  />
                  <div className="flex items-center gap-1">
                    {LABEL_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewLabelColor(c)}
                        className={`w-5 h-5 rounded-full cursor-pointer ${
                          newLabelColor === c ? 'ring-2 ring-offset-1 ring-[#8B5CF6]' : ''
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[#8B5CF6] text-white font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </form>

                <div className="flex flex-col gap-2">
                  {labels.map((lbl) => (
                    <div
                      key={lbl.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]"
                    >
                      <div className="flex items-center gap-2.5 flex-1">
                        <input
                          type="color"
                          value={lbl.color}
                          onChange={(e) =>
                            updateLabel(lbl.id, { color: e.target.value })
                          }
                          className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={lbl.name}
                          onChange={(e) =>
                            updateLabel(lbl.id, { name: e.target.value })
                          }
                          className="bg-transparent border-0 text-xs font-medium focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteLabel(lbl.id)}
                        aria-label={`Delete ${lbl.name}`}
                        className="text-[#9CA3AF] hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'integrations' && (
              <div className="flex flex-col gap-4">
                <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                  Connect external calendars and task tools (demo preview mode).
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {settings.integrations.map((intg) => (
                    <div
                      key={intg.id}
                      className="p-3.5 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Layers className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                        <div className="min-w-0">
                          <div className="font-semibold truncate">
                            {intg.name}
                          </div>
                          <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">
                            {intg.connected ? 'Connected (Demo)' : 'Not connected'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (intg.connected) {
                            updateSettings({
                              integrations: settings.integrations.map((i) =>
                                i.id === intg.id ? { ...i, connected: false } : i
                              ),
                            });
                          } else {
                            setConnectModalItem(intg.id);
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                          intg.connected
                            ? 'bg-[#22C55E]/15 text-[#22C55E]'
                            : 'bg-[#FAFAFA] dark:bg-[#262626] border border-[#E5E7EB] dark:border-[#3A3A3A] hover:border-[#8B5CF6]'
                        }`}
                      >
                        {intg.connected ? 'Disconnect' : 'Connect'}
                      </button>
                    </div>
                  ))}
                </div>

                {connectModalItem && (
                  <div className="p-4 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/40 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                        Demo Connection:{' '}
                        {
                          settings.integrations.find(
                            (i) => i.id === connectModalItem
                          )?.name
                        }
                      </div>
                      <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                        Simulated OAuth state stored locally in your browser.
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConnectModalItem(null)}
                        className="px-2.5 py-1 rounded-lg text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateSettings({
                            integrations: settings.integrations.map((i) =>
                              i.id === connectModalItem
                                ? { ...i, connected: true }
                                : i
                            ),
                          });
                          setConnectModalItem(null);
                        }}
                        className="px-3 py-1 rounded-lg bg-[#8B5CF6] text-white font-medium cursor-pointer"
                      >
                        Enable Demo
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'power' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {POWER_FEATURE_META.map((feat) => {
                  const enabled = settings.powerFeatures[feat.key];
                  return (
                    <div
                      key={feat.key}
                      className="p-3.5 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                          {feat.title}
                        </div>
                        <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 leading-relaxed">
                          {feat.desc}
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() =>
                          updateSettings({
                            powerFeatures: {
                              ...settings.powerFeatures,
                              [feat.key]: !enabled,
                            },
                          })
                        }
                        className={`w-9 h-5 rounded-full transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] p-0.5 shrink-0 cursor-pointer ${
                          enabled
                            ? 'bg-[#8B5CF6]'
                            : 'bg-[#D1D5DB] dark:bg-[#3A3A3A]'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full bg-white transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            enabled ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'analytics' && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]">
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Tasks Completed
                    </div>
                    <div className="text-lg font-bold font-mono tabular-nums mt-1">
                      {completedCount} / {tasks.length}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A]">
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Actual / Estimated
                    </div>
                    <div className="text-lg font-bold font-mono tabular-nums mt-1">
                      {formatDurationBadge(totalActualMinutes)} /{' '}
                      {formatDurationBadge(totalEstMinutes)}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-2.5">
                  <div className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                    Breakdown by Label
                  </div>
                  {labels.map((lbl) => {
                    const count = tasks.filter((t) => t.labelId === lbl.id).length;
                    const done = tasks.filter(
                      (t) => t.labelId === lbl.id && t.completed
                    ).length;
                    return (
                      <div
                        key={lbl.id}
                        className="flex items-center justify-between py-1 border-b last:border-b-0 border-[#E5E7EB]/60 dark:border-[#2A2A2A]"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: lbl.color }}
                          />
                          <span className="font-medium">{lbl.name}</span>
                        </div>
                        <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                          {done}/{count} done
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'help' && (
              <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-3 leading-relaxed">
                <div className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                  Quick Tips
                </div>
                <ul className="list-disc pl-4 flex flex-col gap-1.5 text-[#6B7280] dark:text-[#9CA3AF]">
                  <li>
                    Capture unscheduled tasks in Brain Dump, then move or drag them to any day column.
                  </li>
                  <li>
                    Schedule tasks onto the Timebox timeline to block out focus hours.
                  </li>
                  <li>
                    Use <kbd className="px-1.5 py-0.5 rounded bg-[#F3F4F6] dark:bg-[#262626] font-mono">Ctrl + K</kbd> to search tasks or <kbd className="px-1.5 py-0.5 rounded bg-[#F3F4F6] dark:bg-[#262626] font-mono">Shift + F</kbd> to focus on Today.
                  </li>
                </ul>
              </div>
            )}

            {tab === 'apps' && (
              <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-3">
                <div className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                  Desktop & Mobile Apps
                </div>
                <div className="text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                  You are currently running the responsive web app with offline-ready local storage. A companion Flutter iOS & Android source project is also included in the workspace.
                </div>
              </div>
            )}

            {tab === 'data' && (
              <div className="p-4 rounded-xl bg-white dark:bg-[#161616] border border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                      Export JSON Backup
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Download your tasks, labels, timeboxes, and preferences.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="px-3 py-1.5 rounded-lg bg-[#8B5CF6] text-white font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export</span>
                  </button>
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#2A2A2A] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[#111827] dark:text-[#F3F4F6]">
                      Reset local data
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      Clears localStorage and restores default workspace items.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetLocalData}
                    className="px-3 py-1.5 rounded-lg border border-[#EF4444]/40 text-[#EF4444] hover:bg-[#EF4444]/10 font-medium cursor-pointer"
                  >
                    Reset local data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC = () => {
  const { settingsOpen } = usePlanner();
  if (!settingsOpen) return null;
  return <SettingsModalContent />;
};
