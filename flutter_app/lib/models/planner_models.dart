import 'package:flutter/material.dart';

enum HabitVisualType { heatmap, barChart, sparkline }

enum TaskRepeatCadence { none, everyDay, weekdays, weekly, monthly }

extension TaskRepeatLabel on TaskRepeatCadence {
  String get label {
    switch (this) {
      case TaskRepeatCadence.none:
        return 'No repeat';
      case TaskRepeatCadence.everyDay:
        return 'Every day';
      case TaskRepeatCadence.weekdays:
        return 'Weekdays';
      case TaskRepeatCadence.weekly:
        return 'Weekly';
      case TaskRepeatCadence.monthly:
        return 'Monthly';
    }
  }
}

class HabitModel {
  final String id;
  final String title;
  final String iconKey;
  final int colorValue;
  final HabitVisualType visualType;
  final int targetValue;
  final int stepValue;
  final String unit;
  final List<int> historyValues; // Past days + today at last index
  final Set<String> completedDates; // YYYY-MM-DD keys for heatmap

  const HabitModel({
    required this.id,
    required this.title,
    required this.iconKey,
    required this.colorValue,
    required this.visualType,
    this.targetValue = 1,
    this.stepValue = 1,
    this.unit = '',
    this.historyValues = const [],
    this.completedDates = const {},
  });

  Color get color => Color(colorValue);

  bool isCompletedOn(String dateKey, Map<String, int> dailyLogs) {
    if (visualType == HabitVisualType.heatmap) {
      return completedDates.contains(dateKey);
    }
    return (dailyLogs[dateKey] ?? 0) >= targetValue;
  }

  HabitModel copyWith({
    String? title,
    String? iconKey,
    int? colorValue,
    HabitVisualType? visualType,
    int? targetValue,
    int? stepValue,
    String? unit,
    List<int>? historyValues,
    Set<String>? completedDates,
  }) {
    return HabitModel(
      id: id,
      title: title ?? this.title,
      iconKey: iconKey ?? this.iconKey,
      colorValue: colorValue ?? this.colorValue,
      visualType: visualType ?? this.visualType,
      targetValue: targetValue ?? this.targetValue,
      stepValue: stepValue ?? this.stepValue,
      unit: unit ?? this.unit,
      historyValues: historyValues ?? this.historyValues,
      completedDates: completedDates ?? this.completedDates,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'iconKey': iconKey,
        'colorValue': colorValue,
        'visualType': visualType.name,
        'targetValue': targetValue,
        'stepValue': stepValue,
        'unit': unit,
        'historyValues': historyValues,
        'completedDates': completedDates.toList(),
      };

  factory HabitModel.fromJson(Map<String, dynamic> json) => HabitModel(
        id: json['id'] as String,
        title: json['title'] as String,
        iconKey: json['iconKey'] as String? ?? 'check',
        colorValue: json['colorValue'] as int,
        visualType: HabitVisualType.values.firstWhere(
          (e) => e.name == json['visualType'],
          orElse: () => HabitVisualType.heatmap,
        ),
        targetValue: json['targetValue'] as int? ?? 1,
        stepValue: json['stepValue'] as int? ?? 1,
        unit: json['unit'] as String? ?? '',
        historyValues: (json['historyValues'] as List<dynamic>? ?? [])
            .map((e) => (e as num).toInt())
            .toList(),
        completedDates: (json['completedDates'] as List<dynamic>? ?? [])
            .map((e) => e.toString())
            .toSet(),
      );
}

class SubtaskItem {
  final String id;
  final String title;
  final bool isDone;

  const SubtaskItem({
    required this.id,
    required this.title,
    this.isDone = false,
  });

  SubtaskItem copyWith({String? title, bool? isDone}) => SubtaskItem(
        id: id,
        title: title ?? this.title,
        isDone: isDone ?? this.isDone,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'isDone': isDone,
      };

  factory SubtaskItem.fromJson(Map<String, dynamic> json) => SubtaskItem(
        id: json['id'] as String,
        title: json['title'] as String? ?? '',
        isDone: json['isDone'] as bool? ?? false,
      );
}

class TaskItem {
  final String id;
  final String title;
  final String listKey; // 'brain_dump' or 'YYYY-MM-DD'
  final bool isDone;
  final int estimatedMinutes;
  final int actualSeconds;
  final String? label;
  final TaskRepeatCadence repeat;
  final String notes;
  final List<SubtaskItem> subtasks;

  const TaskItem({
    required this.id,
    required this.title,
    required this.listKey,
    this.isDone = false,
    this.estimatedMinutes = 0,
    this.actualSeconds = 0,
    this.label,
    this.repeat = TaskRepeatCadence.none,
    this.notes = '',
    this.subtasks = const [],
  });

  int get completedSubtasks => subtasks.where((s) => s.isDone).length;

  TaskItem copyWith({
    String? title,
    String? listKey,
    bool? isDone,
    int? estimatedMinutes,
    int? actualSeconds,
    String? label,
    bool clearLabel = false,
    TaskRepeatCadence? repeat,
    String? notes,
    List<SubtaskItem>? subtasks,
  }) {
    return TaskItem(
      id: id,
      title: title ?? this.title,
      listKey: listKey ?? this.listKey,
      isDone: isDone ?? this.isDone,
      estimatedMinutes: estimatedMinutes ?? this.estimatedMinutes,
      actualSeconds: actualSeconds ?? this.actualSeconds,
      label: clearLabel ? null : (label ?? this.label),
      repeat: repeat ?? this.repeat,
      notes: notes ?? this.notes,
      subtasks: subtasks ?? this.subtasks,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'listKey': listKey,
        'isDone': isDone,
        'estimatedMinutes': estimatedMinutes,
        'actualSeconds': actualSeconds,
        'label': label,
        'repeat': repeat.name,
        'notes': notes,
        'subtasks': subtasks.map((e) => e.toJson()).toList(),
      };

  factory TaskItem.fromJson(Map<String, dynamic> json) => TaskItem(
        id: json['id'] as String,
        title: json['title'] as String,
        listKey: json['listKey'] as String,
        isDone: json['isDone'] as bool? ?? false,
        estimatedMinutes: json['estimatedMinutes'] as int? ?? 0,
        actualSeconds: json['actualSeconds'] as int? ?? 0,
        label: json['label'] as String?,
        repeat: TaskRepeatCadence.values.firstWhere(
          (e) => e.name == json['repeat'],
          orElse: () => TaskRepeatCadence.none,
        ),
        notes: json['notes'] as String? ?? '',
        subtasks: (json['subtasks'] as List<dynamic>? ?? [])
            .map((e) => SubtaskItem.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class TimeboxEntry {
  final String id;
  final String dateKey;
  final int hour; // -1 for All Day, 6..22 for hourly slots
  final String title;
  final int durationMinutes;
  final int colorValue;

  const TimeboxEntry({
    required this.id,
    required this.dateKey,
    required this.hour,
    required this.title,
    required this.durationMinutes,
    required this.colorValue,
  });

  Color get color => Color(colorValue);

  Map<String, dynamic> toJson() => {
        'id': id,
        'dateKey': dateKey,
        'hour': hour,
        'title': title,
        'durationMinutes': durationMinutes,
        'colorValue': colorValue,
      };

  factory TimeboxEntry.fromJson(Map<String, dynamic> json) => TimeboxEntry(
        id: json['id'] as String,
        dateKey: json['dateKey'] as String,
        hour: json['hour'] as int,
        title: json['title'] as String,
        durationMinutes: json['durationMinutes'] as int? ?? 30,
        colorValue: json['colorValue'] as int? ?? 0xFF1E824C,
      );
}
