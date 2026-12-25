import 'package:flutter/material.dart';
import '../models/planner_models.dart';

IconData habitIconFromKey(String key) {
  switch (key) {
    case 'directions_run':
      return Icons.directions_run;
    case 'self_improvement':
      return Icons.self_improvement;
    case 'menu_book':
      return Icons.menu_book;
    case 'water_drop':
      return Icons.water_drop;
    case 'music_note':
      return Icons.music_note;
    default:
      return Icons.check_circle_outline;
  }
}

class HabitCard extends StatelessWidget {
  final HabitModel habit;
  final String dateKey;
  final int currentValue;
  final VoidCallback onToggleHeatmap;
  final VoidCallback onStepProgress;
  final VoidCallback? onLongPressEdit;

  const HabitCard({
    super.key,
    required this.habit,
    required this.dateKey,
    required this.currentValue,
    required this.onToggleHeatmap,
    required this.onStepProgress,
    this.onLongPressEdit,
  });

  @override
  Widget build(BuildContext context) {
    final isDone = habit.visualType == HabitVisualType.heatmap
        ? habit.completedDates.contains(dateKey)
        : currentValue >= habit.targetValue;

    return GestureDetector(
      onLongPress: onLongPressEdit,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: habit.color,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Container(
                  width: 26,
                  height: 26,
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Icon(
                    habitIconFromKey(habit.iconKey),
                    size: 16,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    habit.title,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                if (habit.visualType != HabitVisualType.heatmap) ...[
                  Text(
                    habit.unit == 'pages'
                        ? '$currentValue/${habit.targetValue} ${habit.unit}'
                        : '$currentValue ${habit.unit}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      fontFeatures: [FontFeature.tabularFigures()],
                    ),
                  ),
                  const SizedBox(width: 8),
                  GestureDetector(
                    onTap: onStepProgress,
                    child: Container(
                      width: 26,
                      height: 26,
                      decoration: const BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        Icons.edit,
                        size: 14,
                        color: habit.color,
                      ),
                    ),
                  ),
                ] else
                  GestureDetector(
                    onTap: onToggleHeatmap,
                    child: Container(
                      width: 26,
                      height: 26,
                      decoration: BoxDecoration(
                        color: isDone ? Colors.white : Colors.transparent,
                        shape: BoxShape.circle,
                        border: Border.all(color: Colors.white, width: 2),
                      ),
                      child: isDone
                          ? Icon(Icons.check, size: 15, color: habit.color)
                          : null,
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 10),
            if (habit.visualType == HabitVisualType.heatmap)
              _HeatmapGrid(
                isDoneToday: isDone,
                seed: habit.id.hashCode,
                onTapToday: onToggleHeatmap,
              )
            else if (habit.visualType == HabitVisualType.barChart)
              _HabitBarChart(
                values: habit.historyValues,
                target: habit.targetValue,
              )
            else
              _HabitSparklineChart(
                values: habit.historyValues,
                target: habit.targetValue,
              ),
          ],
        ),
      ),
    );
  }
}

class _HeatmapGrid extends StatelessWidget {
  final bool isDoneToday;
  final int seed;
  final VoidCallback onTapToday;

  const _HeatmapGrid({
    required this.isDoneToday,
    required this.seed,
    required this.onTapToday,
  });

  @override
  Widget build(BuildContext context) {
    const int rows = 5;
    const int cols = 20;
    return GestureDetector(
      onTap: onTapToday,
      child: Column(
        children: List.generate(rows, (r) {
          return Padding(
            padding: EdgeInsets.only(bottom: r == rows - 1 ? 0 : 4),
            child: Row(
              children: List.generate(cols, (c) {
                final idx = r * cols + c;
                final isLast = idx == rows * cols - 1;
                final active = isLast
                    ? isDoneToday
                    : ((idx * 13 + seed.abs()) % 7) > 1;
                return Expanded(
                  child: Container(
                    height: 8,
                    margin: EdgeInsets.only(right: c == cols - 1 ? 0 : 4),
                    decoration: BoxDecoration(
                      color: active
                          ? Colors.white
                          : Colors.white.withValues(alpha: 0.25),
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                );
              }),
            ),
          );
        }),
      ),
    );
  }
}

class _HabitBarChart extends StatelessWidget {
  final List<int> values;
  final int target;

  const _HabitBarChart({required this.values, required this.target});

  @override
  Widget build(BuildContext context) {
    final items = values.isEmpty ? [0, 5, 10, 0] : values;
    return Column(
      children: [
        SizedBox(
          height: 44,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: List.generate(items.length, (i) {
              final ratio = target == 0 ? 0.0 : (items[i] / target).clamp(0.0, 1.0);
              return Expanded(
                child: Container(
                  margin: EdgeInsets.only(right: i == items.length - 1 ? 0 : 5),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.16),
                    borderRadius: BorderRadius.circular(3),
                  ),
                  alignment: Alignment.bottomCenter,
                  child: FractionallySizedBox(
                    heightFactor: ratio == 0 ? 0.08 : ratio,
                    widthFactor: 1,
                    child: Container(
                      decoration: BoxDecoration(
                        color: ratio == 0
                            ? Colors.white.withValues(alpha: 0.5)
                            : Colors.white,
                        borderRadius: BorderRadius.circular(3),
                      ),
                    ),
                  ),
                ),
              );
            }),
          ),
        ),
        const SizedBox(height: 4),
        Row(
          children: List.generate(items.length, (i) {
            final day = 16 + i;
            return Expanded(
              child: Text(
                '$day',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 10,
                  fontWeight: FontWeight.w500,
                ),
              ),
            );
          }),
        ),
      ],
    );
  }
}

class _HabitSparklineChart extends StatelessWidget {
  final List<int> values;
  final int target;

  const _HabitSparklineChart({required this.values, required this.target});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 44,
          width: double.infinity,
          child: CustomPaint(
            painter: _SparklinePainter(values: values, target: target),
          ),
        ),
        const SizedBox(height: 4),
        const Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('15', style: TextStyle(color: Colors.white, fontSize: 10)),
            Text('20', style: TextStyle(color: Colors.white, fontSize: 10)),
            Text('25', style: TextStyle(color: Colors.white, fontSize: 10)),
          ],
        ),
      ],
    );
  }
}

class _SparklinePainter extends CustomPainter {
  final List<int> values;
  final int target;

  _SparklinePainter({required this.values, required this.target});

  @override
  void paint(Canvas canvas, Size size) {
    final basePaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.3)
      ..strokeWidth = 1;
    canvas.drawLine(
      Offset(4, size.height - 6),
      Offset(size.width - 4, size.height - 6),
      basePaint,
    );

    if (values.isEmpty) return;
    final linePaint = Paint()
      ..color = Colors.white
      ..strokeWidth = 1.8
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final dotPaint = Paint()..color = Colors.white;

    final path = Path();
    final stepX = values.length > 1
        ? (size.width - 8) / (values.length - 1)
        : 0.0;
    final points = <Offset>[];
    for (int i = 0; i < values.length; i++) {
      final norm = target == 0 ? 0.0 : (values[i] / target).clamp(0.0, 1.0);
      final x = 4 + i * stepX;
      final y = (size.height - 6) - norm * (size.height - 14);
      points.add(Offset(x, y));
      if (i == 0) {
        path.moveTo(x, y);
      } else {
        path.lineTo(x, y);
      }
    }
    canvas.drawPath(path, linePaint);
    for (final pt in points) {
      canvas.drawCircle(pt, 2.3, dotPaint);
    }
  }

  @override
  bool shouldRepaint(covariant _SparklinePainter oldDelegate) =>
      oldDelegate.values != values || oldDelegate.target != target;
}
