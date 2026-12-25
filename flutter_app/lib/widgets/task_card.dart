import 'package:flutter/material.dart';
import '../models/planner_models.dart';
import '../theme/cadence_theme.dart';

String formatShortDuration(int minutes) {
  final h = minutes ~/ 60;
  final m = minutes % 60;
  return '$h:${m.toString().padLeft(2, '0')}';
}

String formatHoursMinutes(int totalSeconds) {
  final mins = totalSeconds ~/ 60;
  final h = mins ~/ 60;
  final m = mins % 60;
  return '${h}h ${m}m';
}

class TaskCard extends StatefulWidget {
  final TaskItem task;
  final bool isTimerRunning;
  final VoidCallback onToggleDone;
  final VoidCallback onToggleTimer;
  final VoidCallback onOpenDetail;
  final ValueChanged<String> onAddSubtask;
  final ValueChanged<SubtaskItem> onUpdateSubtask;
  final ValueChanged<String> onRemoveSubtask;
  final void Function(int oldIndex, int newIndex) onReorderSubtasks;

  const TaskCard({
    super.key,
    required this.task,
    required this.isTimerRunning,
    required this.onToggleDone,
    required this.onToggleTimer,
    required this.onOpenDetail,
    required this.onAddSubtask,
    required this.onUpdateSubtask,
    required this.onRemoveSubtask,
    required this.onReorderSubtasks,
  });

  @override
  State<TaskCard> createState() => _TaskCardState();
}

class _TaskCardState extends State<TaskCard> {
  bool _expanded = false;

  @override
  Widget build(BuildContext context) {
    final task = widget.task;

    return Container(
      decoration: BoxDecoration(
        color: CadenceColors.surfaceCard,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: widget.isTimerRunning
              ? CadenceColors.accentPurple
              : CadenceColors.borderSubtle,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          InkWell(
            onTap: () => setState(() => _expanded = !_expanded),
            onLongPress: widget.onOpenDetail,
            borderRadius: BorderRadius.circular(10),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  GestureDetector(
                    onTap: widget.onToggleDone,
                    child: Container(
                      width: 18,
                      height: 18,
                      margin: const EdgeInsets.only(top: 2),
                      decoration: BoxDecoration(
                        color: task.isDone
                            ? CadenceColors.accentGreen
                            : Colors.transparent,
                        borderRadius: BorderRadius.circular(4),
                        border: Border.all(
                          color: task.isDone
                              ? CadenceColors.accentGreen
                              : CadenceColors.textSecondary,
                        ),
                      ),
                      child: task.isDone
                          ? const Icon(Icons.check,
                              size: 13, color: Colors.white)
                          : null,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          task.title,
                          style: TextStyle(
                            color: task.isDone
                                ? CadenceColors.textSecondary
                                : CadenceColors.textPrimary,
                            fontSize: 13,
                            fontWeight: FontWeight.w500,
                            decoration: task.isDone
                                ? TextDecoration.lineThrough
                                : null,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            Text(
                              task.label ?? 'Select Label',
                              style: const TextStyle(
                                color: CadenceColors.textSecondary,
                                fontSize: 11,
                              ),
                            ),
                            if (task.repeat != TaskRepeatCadence.none) ...[
                              const SizedBox(width: 8),
                              const Icon(Icons.repeat,
                                  size: 13, color: CadenceColors.textSecondary),
                            ],
                            if (task.subtasks.isNotEmpty) ...[
                              const SizedBox(width: 8),
                              const Icon(Icons.account_tree_outlined,
                                  size: 13, color: CadenceColors.textSecondary),
                              const SizedBox(width: 3),
                              Text(
                                '${task.completedSubtasks}/${task.subtasks.length}',
                                style: const TextStyle(
                                  color: CadenceColors.textSecondary,
                                  fontSize: 11,
                                  fontFeatures: [FontFeature.tabularFigures()],
                                ),
                              ),
                            ],
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  GestureDetector(
                    onTap: widget.onOpenDetail,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 7, vertical: 3),
                      decoration: BoxDecoration(
                        color: CadenceColors.surfacePill,
                        borderRadius: BorderRadius.circular(5),
                      ),
                      child: Text(
                        formatShortDuration(task.estimatedMinutes),
                        style: const TextStyle(
                          color: CadenceColors.textSecondary,
                          fontSize: 11,
                          fontFeatures: [FontFeature.tabularFigures()],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (_expanded) ...[
            const Divider(height: 1, color: CadenceColors.borderSubtle),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              child: Row(
                children: [
                  IconButton(
                    onPressed: widget.onToggleTimer,
                    icon: Icon(
                      widget.isTimerRunning
                          ? Icons.pause_rounded
                          : Icons.play_arrow_outlined,
                      color: widget.isTimerRunning
                          ? CadenceColors.accentPurple
                          : CadenceColors.textPrimary,
                    ),
                    tooltip: widget.isTimerRunning
                        ? 'Pause timer'
                        : 'Start timer',
                  ),
                  const Spacer(),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      const Text(
                        'Actual',
                        style: TextStyle(
                            color: CadenceColors.textSecondary, fontSize: 11),
                      ),
                      Text(
                        formatHoursMinutes(task.actualSeconds),
                        style: TextStyle(
                          color: widget.isTimerRunning
                              ? CadenceColors.accentBlue
                              : CadenceColors.textPrimary,
                          fontSize: 13,
                          fontWeight: FontWeight.w500,
                          fontFeatures: const [FontFeature.tabularFigures()],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(width: 18),
                  GestureDetector(
                    onTap: widget.onOpenDetail,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        const Text(
                          'Estimated',
                          style: TextStyle(
                              color: CadenceColors.textSecondary, fontSize: 11),
                        ),
                        Text(
                          formatHoursMinutes(task.estimatedMinutes * 60),
                          style: const TextStyle(
                            color: CadenceColors.textPrimary,
                            fontSize: 13,
                            fontWeight: FontWeight.w500,
                            fontFeatures: [FontFeature.tabularFigures()],
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const Divider(height: 1, color: CadenceColors.borderSubtle),
            Padding(
              padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (task.subtasks.isNotEmpty)
                    ReorderableListView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      buildDefaultDragHandles: false,
                      itemCount: task.subtasks.length,
                      onReorder: widget.onReorderSubtasks,
                      itemBuilder: (context, index) {
                        final sub = task.subtasks[index];
                        return Container(
                          key: ValueKey(sub.id),
                          margin: const EdgeInsets.only(bottom: 6),
                          padding: const EdgeInsets.symmetric(
                              horizontal: 8, vertical: 6),
                          decoration: BoxDecoration(
                            color: CadenceColors.surfaceHover,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            children: [
                              ReorderableDragStartListener(
                                index: index,
                                child: const Icon(Icons.drag_indicator,
                                    size: 16,
                                    color: CadenceColors.textSecondary),
                              ),
                              const SizedBox(width: 6),
                              GestureDetector(
                                onTap: () => widget.onUpdateSubtask(
                                  sub.copyWith(isDone: !sub.isDone),
                                ),
                                child: Container(
                                  width: 16,
                                  height: 16,
                                  decoration: BoxDecoration(
                                    color: sub.isDone
                                        ? CadenceColors.accentGreen
                                        : Colors.transparent,
                                    borderRadius: BorderRadius.circular(4),
                                    border: Border.all(
                                      color: sub.isDone
                                          ? CadenceColors.accentGreen
                                          : CadenceColors.textSecondary,
                                    ),
                                  ),
                                  child: sub.isDone
                                      ? const Icon(Icons.check,
                                          size: 12, color: Colors.white)
                                      : null,
                                ),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: TextFormField(
                                  initialValue: sub.title,
                                  style: TextStyle(
                                    color: sub.isDone
                                        ? CadenceColors.textSecondary
                                        : CadenceColors.textPrimary,
                                    fontSize: 12,
                                  ),
                                  decoration: const InputDecoration(
                                    isDense: true,
                                    border: InputBorder.none,
                                    hintText: 'Subtask description',
                                    hintStyle: TextStyle(
                                        color: CadenceColors.textSecondary),
                                  ),
                                  onChanged: (val) => widget.onUpdateSubtask(
                                    sub.copyWith(title: val),
                                  ),
                                ),
                              ),
                              PopupMenuButton<String>(
                                icon: const Icon(Icons.more_vert,
                                    size: 16,
                                    color: CadenceColors.textSecondary),
                                onSelected: (action) {
                                  if (action == 'delete') {
                                    widget.onRemoveSubtask(sub.id);
                                  }
                                },
                                itemBuilder: (_) => const [
                                  PopupMenuItem(
                                    value: 'delete',
                                    child: Text('Delete subtask'),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        );
                      },
                    ),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      TextButton.icon(
                        onPressed: () => widget.onAddSubtask(''),
                        icon: const Icon(Icons.add, size: 16),
                        label: const Text('Add subtask',
                            style: TextStyle(fontSize: 12)),
                        style: TextButton.styleFrom(
                          foregroundColor: CadenceColors.textSecondary,
                        ),
                      ),
                      TextButton(
                        onPressed: widget.onOpenDetail,
                        child: const Text('Details',
                            style: TextStyle(
                                fontSize: 12,
                                color: CadenceColors.accentBlue)),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}
