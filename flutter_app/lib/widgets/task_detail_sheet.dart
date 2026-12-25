import 'package:flutter/material.dart';
import '../models/planner_models.dart';
import '../state/planner_controller.dart';
import '../theme/cadence_theme.dart';
import 'task_card.dart';

class TaskDetailSheet extends StatefulWidget {
  final TaskItem task;
  final PlannerController controller;

  const TaskDetailSheet({
    super.key,
    required this.task,
    required this.controller,
  });

  @override
  State<TaskDetailSheet> createState() => _TaskDetailSheetState();
}

class _TaskDetailSheetState extends State<TaskDetailSheet> {
  late TextEditingController _notesController;

  @override
  void initState() {
    super.initState();
    _notesController = TextEditingController(text: widget.task.notes);
  }

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final task = widget.controller.tasks.firstWhere(
      (t) => t.id == widget.task.id,
      orElse: () => widget.task,
    );
    final isRunning = widget.controller.activeTimerTaskId == task.id;

    return Padding(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 16,
        bottom: MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                GestureDetector(
                  onTap: () => widget.controller.toggleTaskDone(task.id),
                  child: Container(
                    width: 22,
                    height: 22,
                    decoration: BoxDecoration(
                      color: task.isDone
                          ? CadenceColors.accentGreen
                          : Colors.transparent,
                      borderRadius: BorderRadius.circular(5),
                      border: Border.all(
                        color: task.isDone
                            ? CadenceColors.accentGreen
                            : CadenceColors.textSecondary,
                      ),
                    ),
                    child: task.isDone
                        ? const Icon(Icons.check, size: 15, color: Colors.white)
                        : null,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    task.title,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: CadenceColors.textPrimary,
                    ),
                  ),
                ),
                PopupMenuButton<String>(
                  icon: const Icon(Icons.more_vert,
                      color: CadenceColors.textSecondary),
                  onSelected: (value) {
                    if (value == 'delete') {
                      widget.controller.deleteTask(task.id);
                      Navigator.of(context).pop();
                    }
                  },
                  itemBuilder: (_) => const [
                    PopupMenuItem(value: 'delete', child: Text('Delete task')),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 18),
            _DetailRow(
              icon: Icons.calendar_today_outlined,
              label: 'Task date',
              child: Row(
                children: [
                  Text(
                    task.listKey == 'brain_dump'
                        ? 'Brain Dump'
                        : (task.listKey == widget.controller.todayKey
                            ? 'Today'
                            : task.listKey),
                    style: const TextStyle(
                      color: CadenceColors.textPrimary,
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(width: 10),
                  GestureDetector(
                    onTap: () {
                      final nextList = task.listKey == 'brain_dump'
                          ? widget.controller.todayKey
                          : 'brain_dump';
                      widget.controller
                          .updateTask(task.copyWith(listKey: nextList));
                      setState(() {});
                    },
                    child: Text(
                      task.listKey == 'brain_dump'
                          ? '(Move to Today)'
                          : '(Move this task to a List)',
                      style: const TextStyle(
                        color: CadenceColors.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            _DetailRow(
              icon: Icons.access_time,
              label: 'Estimated time',
              child: GestureDetector(
                onTap: () async {
                  final next = (task.estimatedMinutes + 15) % 120;
                  widget.controller
                      .updateTask(task.copyWith(estimatedMinutes: next));
                  setState(() {});
                },
                child: Text(
                  task.estimatedMinutes == 0
                      ? 'Click to edit'
                      : formatHoursMinutes(task.estimatedMinutes * 60),
                  style: TextStyle(
                    color: task.estimatedMinutes == 0
                        ? CadenceColors.textSecondary
                        : CadenceColors.textPrimary,
                    fontSize: 13,
                  ),
                ),
              ),
            ),
            _DetailRow(
              icon: Icons.timer_outlined,
              label: 'Actual time',
              child: Row(
                children: [
                  Text(
                    task.actualSeconds == 0
                        ? 'Click to edit'
                        : formatHoursMinutes(task.actualSeconds),
                    style: TextStyle(
                      color: task.actualSeconds == 0
                          ? CadenceColors.textSecondary
                          : CadenceColors.textPrimary,
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(width: 10),
                  GestureDetector(
                    onTap: () {
                      widget.controller.toggleTimer(task.id);
                      setState(() {});
                    },
                    child: Text(
                      isRunning ? '(Stop timer)' : '(Start timer)',
                      style: TextStyle(
                        color: isRunning
                            ? CadenceColors.accentBlue
                            : CadenceColors.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ],
              ),
            ),
            _DetailRow(
              icon: Icons.label_outline,
              label: 'Label',
              child: DropdownButton<String?>(
                value: task.label,
                dropdownColor: CadenceColors.surfaceCard,
                underline: const SizedBox.shrink(),
                hint: const Text(
                  'Select a label',
                  style: TextStyle(
                      color: CadenceColors.textSecondary, fontSize: 13),
                ),
                items: [
                  const DropdownMenuItem<String?>(
                    value: null,
                    child: Text('None'),
                  ),
                  ...PlannerController.availableLabels.map(
                    (l) => DropdownMenuItem<String?>(value: l, child: Text(l)),
                  ),
                ],
                onChanged: (val) {
                  widget.controller.updateTask(
                    val == null
                        ? task.copyWith(clearLabel: true)
                        : task.copyWith(label: val),
                  );
                  setState(() {});
                },
              ),
            ),
            _DetailRow(
              icon: Icons.repeat,
              label: 'Repeats',
              child: DropdownButton<TaskRepeatCadence>(
                value: task.repeat,
                dropdownColor: CadenceColors.surfaceCard,
                underline: const SizedBox.shrink(),
                items: TaskRepeatCadence.values
                    .map(
                      (r) => DropdownMenuItem(
                        value: r,
                        child: Text(r.label,
                            style: const TextStyle(fontSize: 13)),
                      ),
                    )
                    .toList(),
                onChanged: (val) {
                  if (val != null) {
                    widget.controller.updateTask(task.copyWith(repeat: val));
                    setState(() {});
                  }
                },
              ),
            ),
            const Divider(color: CadenceColors.borderSubtle, height: 24),
            const Text(
              'Notes',
              style: TextStyle(
                color: CadenceColors.textSecondary,
                fontSize: 12,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 6),
            TextField(
              controller: _notesController,
              maxLines: 3,
              style: const TextStyle(
                  color: CadenceColors.textPrimary, fontSize: 13),
              decoration: const InputDecoration(
                border: InputBorder.none,
                hintText: 'Add any notes to the task',
                hintStyle: TextStyle(color: CadenceColors.textSecondary),
              ),
              onChanged: (val) =>
                  widget.controller.updateTask(task.copyWith(notes: val)),
            ),
            const Divider(color: CadenceColors.borderSubtle, height: 24),
            const Text(
              'Subtasks',
              style: TextStyle(
                color: CadenceColors.textSecondary,
                fontSize: 12,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 6),
            ...task.subtasks.map(
              (sub) => ListTile(
                dense: true,
                contentPadding: EdgeInsets.zero,
                leading: Checkbox(
                  value: sub.isDone,
                  activeColor: CadenceColors.accentGreen,
                  onChanged: (val) {
                    widget.controller.updateSubtask(
                      task.id,
                      sub.copyWith(isDone: val ?? false),
                    );
                    setState(() {});
                  },
                ),
                title: Text(
                  sub.title.isEmpty ? 'Subtask description' : sub.title,
                  style: const TextStyle(fontSize: 13),
                ),
              ),
            ),
            TextButton.icon(
              onPressed: () {
                widget.controller.addSubtask(task.id, 'New subtask');
                setState(() {});
              },
              icon: const Icon(Icons.add, size: 16),
              label: const Text('Add subtask'),
              style: TextButton.styleFrom(
                foregroundColor: CadenceColors.textPrimary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DetailRow extends StatelessWidget {
  final IconData icon;
  final String label;
  final Widget child;

  const _DetailRow({
    required this.icon,
    required this.label,
    required this.child,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 7),
      child: Row(
        children: [
          Icon(icon, size: 16, color: CadenceColors.textSecondary),
          const SizedBox(width: 8),
          SizedBox(
            width: 112,
            child: Text(
              label,
              style: const TextStyle(
                color: CadenceColors.textSecondary,
                fontSize: 13,
              ),
            ),
          ),
          Expanded(child: child),
        ],
      ),
    );
  }
}
