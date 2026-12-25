import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/planner_models.dart';
import '../theme/cadence_theme.dart';

class PlannerController extends ChangeNotifier {
  static const String _storageKey = 'cadence_planner_state_v1';

  DateTime _anchorDate = DateTime(2026, 12, 25);
  List<HabitModel> _habits = [];
  Map<String, Map<String, int>> _habitLogs = {}; // habitId -> {dateKey: value}
  List<TaskItem> _tasks = [];
  List<TimeboxEntry> _timeboxes = [];
  String? _activeTimerTaskId;
  Timer? _ticker;
  String _searchQuery = '';
  String _viewFilter = 'all'; // all | tasks | habits
  String? _labelFilter;

  DateTime get anchorDate => _anchorDate;
  List<HabitModel> get habits => _habits;
  List<TaskItem> get tasks => _tasks;
  List<TimeboxEntry> get timeboxes => _timeboxes;
  String? get activeTimerTaskId => _activeTimerTaskId;
  String get searchQuery => _searchQuery;
  String get viewFilter => _viewFilter;
  String? get labelFilter => _labelFilter;

  static const List<String> availableLabels = [
    'Work',
    'Health',
    'Learning',
    'Personal',
    'Focus',
  ];

  String dateKey(DateTime date) => DateFormat('yyyy-MM-dd').format(date);
  String get todayKey => dateKey(_anchorDate);

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw != null && raw.isNotEmpty) {
      try {
        final map = jsonDecode(raw) as Map<String, dynamic>;
        _habits = (map['habits'] as List<dynamic>? ?? [])
            .map((e) => HabitModel.fromJson(e as Map<String, dynamic>))
            .toList();
        _tasks = (map['tasks'] as List<dynamic>? ?? [])
            .map((e) => TaskItem.fromJson(e as Map<String, dynamic>))
            .toList();
        _timeboxes = (map['timeboxes'] as List<dynamic>? ?? [])
            .map((e) => TimeboxEntry.fromJson(e as Map<String, dynamic>))
            .toList();
        final logsRaw = map['habitLogs'] as Map<String, dynamic>? ?? {};
        _habitLogs = logsRaw.map(
          (k, v) => MapEntry(
            k,
            (v as Map<String, dynamic>).map(
              (dk, dv) => MapEntry(dk, (dv as num).toInt()),
            ),
          ),
        );
        notifyListeners();
        return;
      } catch (_) {}
    }
    _seedDefaults();
    await _persist();
    notifyListeners();
  }

  void _seedDefaults() {
    final d0 = dateKey(_anchorDate);
    final d1 = dateKey(_anchorDate.add(const Duration(days: 1)));
    final d2 = dateKey(_anchorDate.add(const Duration(days: 2)));

    _habits = [
      HabitModel(
        id: 'h_exercise',
        title: 'Morning Exercise',
        iconKey: 'directions_run',
        colorValue: CadenceColors.habitOrange.toARGB32(),
        visualType: HabitVisualType.heatmap,
        completedDates: {
          dateKey(_anchorDate.subtract(const Duration(days: 1))),
          dateKey(_anchorDate.subtract(const Duration(days: 2))),
          dateKey(_anchorDate.subtract(const Duration(days: 4))),
        },
      ),
      HabitModel(
        id: 'h_meditation',
        title: 'Meditation',
        iconKey: 'self_improvement',
        colorValue: CadenceColors.habitPurple.toARGB32(),
        visualType: HabitVisualType.heatmap,
        completedDates: {
          d0,
          dateKey(_anchorDate.subtract(const Duration(days: 1))),
          dateKey(_anchorDate.subtract(const Duration(days: 3))),
        },
      ),
      HabitModel(
        id: 'h_reading',
        title: 'Reading',
        iconKey: 'menu_book',
        colorValue: CadenceColors.habitGreen.toARGB32(),
        visualType: HabitVisualType.barChart,
        targetValue: 20,
        stepValue: 5,
        unit: 'pages',
        historyValues: const [14, 10, 7, 4, 15, 8, 11, 18, 10, 0],
      ),
      HabitModel(
        id: 'h_water',
        title: 'Drink Water',
        iconKey: 'water_drop',
        colorValue: CadenceColors.habitBlue.toARGB32(),
        visualType: HabitVisualType.sparkline,
        targetValue: 8,
        stepValue: 1,
        unit: 'glasses',
        historyValues: const [5, 6, 2, 7, 6, 7, 3, 2, 8, 3, 0],
      ),
      HabitModel(
        id: 'h_guitar',
        title: 'Guitar Practice',
        iconKey: 'music_note',
        colorValue: CadenceColors.habitAmber.toARGB32(),
        visualType: HabitVisualType.heatmap,
        completedDates: {
          dateKey(_anchorDate.subtract(const Duration(days: 2))),
          dateKey(_anchorDate.subtract(const Duration(days: 5))),
        },
      ),
    ];

    _tasks = [
      const TaskItem(
        id: 't_brain_1',
        title: 'launch my first app',
        listKey: 'brain_dump',
        estimatedMinutes: 0,
        actualSeconds: 0,
      ),
      TaskItem(
        id: 't_today_1',
        title: 'exercise',
        listKey: d0,
        isDone: false,
        estimatedMinutes: 0,
        actualSeconds: 300,
        repeat: TaskRepeatCadence.everyDay,
        subtasks: const [
          SubtaskItem(id: 'st_1', title: 'Warmup stretches 5m', isDone: false),
        ],
      ),
      TaskItem(
        id: 't_sat_1',
        title: 'read book',
        listKey: d1,
        isDone: true,
        estimatedMinutes: 0,
        actualSeconds: 0,
        repeat: TaskRepeatCadence.everyDay,
        subtasks: const [
          SubtaskItem(id: 'st_2', title: 'Chapter 4 notes', isDone: false),
        ],
      ),
      TaskItem(
        id: 't_sat_2',
        title: 'grocery run',
        listKey: d1,
        isDone: false,
        estimatedMinutes: 45,
        actualSeconds: 0,
        repeat: TaskRepeatCadence.weekly,
      ),
      TaskItem(
        id: 't_sun_1',
        title: 'plan next week',
        listKey: d2,
        isDone: false,
        estimatedMinutes: 30,
        actualSeconds: 0,
        repeat: TaskRepeatCadence.weekly,
      ),
    ];

    _timeboxes = [
      TimeboxEntry(
        id: 'tb_1',
        dateKey: d0,
        hour: 7,
        title: 'exercise',
        durationMinutes: 30,
        colorValue: CadenceColors.accentGreen.toARGB32(),
      ),
    ];
  }

  Future<void> _persist() async {
    final prefs = await SharedPreferences.getInstance();
    final payload = jsonEncode({
      'habits': _habits.map((e) => e.toJson()).toList(),
      'tasks': _tasks.map((e) => e.toJson()).toList(),
      'timeboxes': _timeboxes.map((e) => e.toJson()).toList(),
      'habitLogs': _habitLogs,
    });
    await prefs.setString(_storageKey, payload);
  }

  void shiftDay(int delta) {
    _anchorDate = _anchorDate.add(Duration(days: delta));
    notifyListeners();
  }

  void goToToday() {
    _anchorDate = DateTime(2026, 12, 25);
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  void setViewFilter(String filter) {
    _viewFilter = filter;
    notifyListeners();
  }

  void setLabelFilter(String? label) {
    _labelFilter = label;
    notifyListeners();
  }

  int getHabitCount(String habitId, String key) {
    return _habitLogs[habitId]?[key] ?? 0;
  }

  int markedHabitsCount(String key) {
    int count = 0;
    for (final h in _habits) {
      if (h.isCompletedOn(key, _habitLogs[h.id] ?? const {})) {
        count++;
      }
    }
    return count;
  }

  void toggleHeatmapHabit(String habitId, String key) {
    final idx = _habits.indexWhere((h) => h.id == habitId);
    if (idx == -1) return;
    final habit = _habits[idx];
    final nextDates = Set<String>.from(habit.completedDates);
    if (nextDates.contains(key)) {
      nextDates.remove(key);
    } else {
      nextDates.add(key);
    }
    _habits[idx] = habit.copyWith(completedDates: nextDates);
    _persist();
    notifyListeners();
  }

  void incrementHabitProgress(String habitId, String key) {
    final idx = _habits.indexWhere((h) => h.id == habitId);
    if (idx == -1) return;
    final habit = _habits[idx];
    final logs = Map<String, int>.from(_habitLogs[habitId] ?? {});
    final current = logs[key] ?? 0;
    final next = current >= habit.targetValue
        ? 0
        : (current + habit.stepValue).clamp(0, habit.targetValue);
    logs[key] = next;
    _habitLogs[habitId] = logs;

    if (habit.historyValues.isNotEmpty) {
      final hist = List<int>.from(habit.historyValues);
      hist[hist.length - 1] = next;
      _habits[idx] = habit.copyWith(historyValues: hist);
    }
    _persist();
    notifyListeners();
  }

  void setHabitValue(String habitId, String key, int value) {
    final idx = _habits.indexWhere((h) => h.id == habitId);
    if (idx == -1) return;
    final habit = _habits[idx];
    final logs = Map<String, int>.from(_habitLogs[habitId] ?? {});
    logs[key] = value.clamp(0, habit.targetValue * 4);
    _habitLogs[habitId] = logs;
    if (habit.historyValues.isNotEmpty) {
      final hist = List<int>.from(habit.historyValues);
      hist[hist.length - 1] = logs[key]!;
      _habits[idx] = habit.copyWith(historyValues: hist);
    }
    _persist();
    notifyListeners();
  }

  void addHabit(HabitModel habit) {
    _habits.add(habit);
    _persist();
    notifyListeners();
  }

  void deleteHabit(String id) {
    _habits.removeWhere((h) => h.id == id);
    _habitLogs.remove(id);
    _persist();
    notifyListeners();
  }

  List<TaskItem> tasksForList(String listKey) {
    return _tasks.where((t) {
      if (t.listKey != listKey) return false;
      if (_searchQuery.isNotEmpty &&
          !t.title.toLowerCase().contains(_searchQuery.toLowerCase())) {
        return false;
      }
      if (_labelFilter != null && t.label != _labelFilter) return false;
      return true;
    }).toList();
  }

  void addTask(String title, String listKey) {
    final trimmed = title.trim();
    if (trimmed.isEmpty) return;
    final item = TaskItem(
      id: 't_${DateTime.now().microsecondsSinceEpoch}',
      title: trimmed,
      listKey: listKey,
    );
    _tasks.insert(0, item);
    _persist();
    notifyListeners();
  }

  void updateTask(TaskItem updated) {
    final idx = _tasks.indexWhere((t) => t.id == updated.id);
    if (idx == -1) return;
    _tasks[idx] = updated;
    _persist();
    notifyListeners();
  }

  void deleteTask(String id) {
    if (_activeTimerTaskId == id) {
      stopTimer();
    }
    _tasks.removeWhere((t) => t.id == id);
    _persist();
    notifyListeners();
  }

  void toggleTaskDone(String id) {
    final idx = _tasks.indexWhere((t) => t.id == id);
    if (idx == -1) return;
    _tasks[idx] = _tasks[idx].copyWith(isDone: !_tasks[idx].isDone);
    _persist();
    notifyListeners();
  }

  void toggleTimer(String taskId) {
    if (_activeTimerTaskId == taskId) {
      stopTimer();
      return;
    }
    _ticker?.cancel();
    _activeTimerTaskId = taskId;
    _ticker = Timer.periodic(const Duration(seconds: 1), (_) {
      final idx = _tasks.indexWhere((t) => t.id == _activeTimerTaskId);
      if (idx == -1) {
        stopTimer();
        return;
      }
      _tasks[idx] = _tasks[idx].copyWith(
        actualSeconds: _tasks[idx].actualSeconds + 1,
      );
      if (_tasks[idx].actualSeconds % 5 == 0) {
        _persist();
      }
      notifyListeners();
    });
    notifyListeners();
  }

  void stopTimer() {
    _ticker?.cancel();
    _ticker = null;
    _activeTimerTaskId = null;
    _persist();
    notifyListeners();
  }

  void addSubtask(String taskId, String description) {
    final idx = _tasks.indexWhere((t) => t.id == taskId);
    if (idx == -1) return;
    final list = List<SubtaskItem>.from(_tasks[idx].subtasks);
    list.add(
      SubtaskItem(
        id: 'st_${DateTime.now().microsecondsSinceEpoch}',
        title: description,
      ),
    );
    _tasks[idx] = _tasks[idx].copyWith(subtasks: list);
    _persist();
    notifyListeners();
  }

  void updateSubtask(String taskId, SubtaskItem sub) {
    final idx = _tasks.indexWhere((t) => t.id == taskId);
    if (idx == -1) return;
    final list = _tasks[idx]
        .subtasks
        .map((s) => s.id == sub.id ? sub : s)
        .toList();
    _tasks[idx] = _tasks[idx].copyWith(subtasks: list);
    _persist();
    notifyListeners();
  }

  void removeSubtask(String taskId, String subtaskId) {
    final idx = _tasks.indexWhere((t) => t.id == taskId);
    if (idx == -1) return;
    final list = _tasks[idx].subtasks.where((s) => s.id != subtaskId).toList();
    _tasks[idx] = _tasks[idx].copyWith(subtasks: list);
    _persist();
    notifyListeners();
  }

  void reorderSubtasks(String taskId, int oldIndex, int newIndex) {
    final idx = _tasks.indexWhere((t) => t.id == taskId);
    if (idx == -1) return;
    final list = List<SubtaskItem>.from(_tasks[idx].subtasks);
    if (newIndex > oldIndex) newIndex -= 1;
    final moved = list.removeAt(oldIndex);
    list.insert(newIndex, moved);
    _tasks[idx] = _tasks[idx].copyWith(subtasks: list);
    _persist();
    notifyListeners();
  }

  void addTimeboxEntry(TimeboxEntry entry) {
    _timeboxes.add(entry);
    _persist();
    notifyListeners();
  }

  void removeTimeboxEntry(String id) {
    _timeboxes.removeWhere((e) => e.id == id);
    _persist();
    notifyListeners();
  }

  @override
  void dispose() {
    _ticker?.cancel();
    super.dispose();
  }
}
