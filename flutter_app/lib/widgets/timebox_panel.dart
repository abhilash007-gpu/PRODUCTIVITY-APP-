import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/planner_models.dart';
import '../state/planner_controller.dart';
import '../theme/cadence_theme.dart';

class TimeboxPanel extends StatelessWidget {
  final PlannerController controller;

  const TimeboxPanel({super.key, required this.controller});

  String _hourLabel(int hour) {
    if (hour == 12) return '12PM';
    if (hour > 12) return '${hour - 12}PM';
    return '${hour}AM';
  }

  @override
  Widget build(BuildContext context) {
    final anchor = controller.anchorDate;
    final key = controller.todayKey;
    final entries =
        controller.timeboxes.where((e) => e.dateKey == key).toList();

    return Column(
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: const BoxDecoration(
            border: Border(
              bottom: BorderSide(color: CadenceColors.borderSubtle),
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Row(
                children: [
                  Icon(Icons.schedule,
                      size: 16, color: CadenceColors.textSecondary),
                  SizedBox(width: 8),
                  Text(
                    'Timebox',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: CadenceColors.textPrimary,
                    ),
                  ),
                ],
              ),
              Row(
                children: [
                  IconButton(
                    icon: const Icon(Icons.chevron_left, size: 18),
                    onPressed: () => controller.shiftDay(-1),
                    visualDensity: VisualDensity.compact,
                  ),
                  GestureDetector(
                    onTap: controller.goToToday,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: CadenceColors.surfaceCard,
                        borderRadius: BorderRadius.circular(5),
                        border:
                            Border.all(color: CadenceColors.borderSubtle),
                      ),
                      child: const Text(
                        'Today',
                        style: TextStyle(fontSize: 11),
                      ),
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.chevron_right, size: 18),
                    onPressed: () => controller.shiftDay(1),
                    visualDensity: VisualDensity.compact,
                  ),
                ],
              ),
            ],
          ),
        ),
        Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: const BoxDecoration(
            border: Border(
              bottom: BorderSide(color: CadenceColors.borderSubtle),
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                DateFormat('EEE').format(anchor),
                style: const TextStyle(
                    color: CadenceColors.textSecondary, fontSize: 12),
              ),
              const SizedBox(width: 6),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                decoration: BoxDecoration(
                  color: CadenceColors.accentPurple,
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  DateFormat('d').format(anchor),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: ListView.separated(
            itemCount: 18,
            separatorBuilder: (_, __) =>
                const Divider(height: 1, color: CadenceColors.borderSubtle),
            itemBuilder: (context, idx) {
              final hour = idx == 0 ? -1 : idx + 5;
              final hourEntries =
                  entries.where((e) => e.hour == hour).toList();
              return InkWell(
                onTap: () => _showAddBlockDialog(context, key, hour),
                child: Container(
                  height: hour == -1 ? 40 : 58,
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SizedBox(
                        width: 44,
                        child: Text(
                          hour == -1 ? 'All Day' : _hourLabel(hour),
                          style: const TextStyle(
                            color: CadenceColors.textSecondary,
                            fontSize: 11,
                            fontFeatures: [FontFeature.tabularFigures()],
                          ),
                        ),
                      ),
                      Expanded(
                        child: Wrap(
                          spacing: 6,
                          runSpacing: 4,
                          children: hourEntries.map((entry) {
                            return GestureDetector(
                              onLongPress: () =>
                                  controller.removeTimeboxEntry(entry.id),
                              child: Container(
                                width: double.infinity,
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(
                                  color: entry.color.withValues(alpha: 0.22),
                                  borderRadius: BorderRadius.circular(5),
                                  border: Border.all(
                                      color:
                                          entry.color.withValues(alpha: 0.5)),
                                ),
                                child: Text(
                                  '${entry.title} · ${entry.durationMinutes}m',
                                  style: const TextStyle(
                                    color: CadenceColors.textPrimary,
                                    fontSize: 11,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Future<void> _showAddBlockDialog(
      BuildContext context, String dateKey, int hour) async {
    final textController = TextEditingController();
    int duration = 30;
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(hour == -1 ? 'Add All Day Block' : 'Schedule ${_hourLabel(hour)}'),
        content: TextField(
          controller: textController,
          autofocus: true,
          decoration: const InputDecoration(hintText: 'Task or focus block'),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              if (textController.text.trim().isNotEmpty) {
                controller.addTimeboxEntry(
                  TimeboxEntry(
                    id: 'tb_${DateTime.now().microsecondsSinceEpoch}',
                    dateKey: dateKey,
                    hour: hour,
                    title: textController.text.trim(),
                    durationMinutes: duration,
                    colorValue: CadenceColors.accentGreen.toARGB32(),
                  ),
                );
              }
              Navigator.pop(ctx);
            },
            child: const Text('Schedule'),
          ),
        ],
      ),
    );
  }
}
