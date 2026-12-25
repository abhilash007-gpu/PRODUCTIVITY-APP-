import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import '../models/planner_models.dart';
import '../state/planner_controller.dart';
import '../theme/cadence_theme.dart';
import '../widgets/habit_card.dart';
import '../widgets/task_card.dart';
import '../widgets/task_detail_sheet.dart';
import '../widgets/timebox_panel.dart';

class HomeScreen extends StatefulWidget {
  final PlannerController controller;

  const HomeScreen({super.key, required this.controller});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _mobileTab = 0; // 0: Today, 1: Brain Dump, 2: Timebox
  bool _showBrainDump = true;
  bool _showTimebox = true;

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: widget.controller,
      builder: (context, _) {
        return LayoutBuilder(
          builder: (context, constraints) {
            final isDesktop = constraints.maxWidth >= 960;
            return Scaffold(
              backgroundColor: CadenceColors.surface,
              body: SafeArea(
                child: Column(
                  children: [
                    _buildTopBar(isDesktop),
                    if (!isDesktop) _buildMobileSwitcher(),
                    Expanded(
                      child: isDesktop
                          ? _buildDesktopBody()
                          : _buildMobileBody(),
                    ),
                  ],
                ),
              ),
              floatingActionButton: FloatingActionButton.small(
                onPressed: _showCreateHabitDialog,
                backgroundColor: CadenceColors.accentPurple,
                foregroundColor: Colors.white,
                tooltip: 'New Habit',
                child: const Icon(Icons.add),
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildTopBar(bool isDesktop) {
    return Container(
      height: 52,
      padding: const EdgeInsets.symmetric(horizontal: 16),
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: CadenceColors.borderSubtle)),
      ),
      child: Row(
        children: [
          Text(
            'cadence',
            style: GoogleFonts.newsreader(
              fontSize: 22,
              fontWeight: FontWeight.w600,
              color: CadenceColors.textPrimary,
            ),
          ),
          const SizedBox(width: 14),
          if (isDesktop) ...[
            IconButton(
              icon: const Icon(Icons.dock_to_right, size: 18),
              onPressed: () => setState(() => _showBrainDump = !_showBrainDump),
              tooltip: 'Toggle Brain Dump',
            ),
          ],
          GestureDetector(
            onTap: widget.controller.goToToday,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: CadenceColors.surfaceCard,
                borderRadius: BorderRadius.circular(6),
                border: Border.all(color: CadenceColors.borderSubtle),
              ),
              child: const Text('Today', style: TextStyle(fontSize: 12)),
            ),
          ),
          if (isDesktop) ...[
            IconButton(
              icon: const Icon(Icons.chevron_left, size: 18),
              onPressed: () => widget.controller.shiftDay(-1),
            ),
            IconButton(
              icon: const Icon(Icons.chevron_right, size: 18),
              onPressed: () => widget.controller.shiftDay(1),
            ),
          ],
          const Spacer(),
          IconButton(
            icon: const Icon(Icons.search, size: 18),
            onPressed: _showSearchDialog,
          ),
          if (isDesktop) ...[
            Container(
              padding: const EdgeInsets.all(2),
              decoration: BoxDecoration(
                color: CadenceColors.surfacePanel,
                borderRadius: BorderRadius.circular(6),
                border: Border.all(color: CadenceColors.borderSubtle),
              ),
              child: Row(
                children: [
                  _modeTab('All', 'all'),
                  _modeTab('Tasks', 'tasks'),
                ],
              ),
            ),
            const SizedBox(width: 10),
          ],
          Container(
            width: 28,
            height: 28,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: CadenceColors.surfacePill,
              shape: BoxShape.circle,
              border: Border.all(color: CadenceColors.borderInput),
            ),
            child: const Text(
              'AP',
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
            ),
          ),
          if (isDesktop)
            IconButton(
              icon: const Icon(Icons.dock_to_left, size: 18),
              onPressed: () => setState(() => _showTimebox = !_showTimebox),
              tooltip: 'Toggle Timebox',
            ),
        ],
      ),
    );
  }

  Widget _modeTab(String label, String key) {
    final active = widget.controller.viewFilter == key;
    return GestureDetector(
      onTap: () => widget.controller.setViewFilter(key),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(
          color: active ? CadenceColors.surfacePill : Colors.transparent,
          borderRadius: BorderRadius.circular(4),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: active
                ? CadenceColors.textPrimary
                : CadenceColors.textSecondary,
          ),
        ),
      ),
    );
  }

  Widget _buildMobileSwitcher() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 6),
      child: Container(
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
          color: CadenceColors.surfacePanel,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: CadenceColors.borderSubtle),
        ),
        child: Row(
          children: [
            _mobileTabItem(0, 'Today'),
            _mobileTabItem(1, 'Brain Dump'),
            _mobileTabItem(2, 'Timebox'),
          ],
        ),
      ),
    );
  }

  Widget _mobileTabItem(int idx, String label) {
    final active = _mobileTab == idx;
    return Expanded(
      child: GestureDetector(
        onTap: () => setState(() => _mobileTab = idx),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 7),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: active ? CadenceColors.surfacePill : Colors.transparent,
            borderRadius: BorderRadius.circular(5),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: active
                  ? CadenceColors.textPrimary
                  : CadenceColors.textSecondary,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildDesktopBody() {
    final d0 = widget.controller.anchorDate;
    final d1 = d0.add(const Duration(days: 1));
    final d2 = d0.add(const Duration(days: 2));

    return Row(
      children: [
        if (_showBrainDump)
          Container(
            width: 260,
            decoration: const BoxDecoration(
              color: CadenceColors.surfacePanel,
              border: Border(
                right: BorderSide(color: CadenceColors.borderSubtle),
              ),
            ),
            child: _buildBrainDumpColumn(),
          ),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(child: _buildDayColumn(d0, isToday: true)),
                const SizedBox(width: 16),
                Expanded(child: _buildDayColumn(d1)),
                const SizedBox(width: 16),
                Expanded(child: _buildDayColumn(d2)),
              ],
            ),
          ),
        ),
        if (_showTimebox)
          Container(
            width: 280,
            decoration: const BoxDecoration(
              color: CadenceColors.surfacePanel,
              border: Border(
                left: BorderSide(color: CadenceColors.borderSubtle),
              ),
            ),
            child: TimeboxPanel(controller: widget.controller),
          ),
      ],
    );
  }

  Widget _buildMobileBody() {
    if (_mobileTab == 1) return _buildBrainDumpColumn();
    if (_mobileTab == 2) return TimeboxPanel(controller: widget.controller);
    final d0 = widget.controller.anchorDate;
    final d1 = d0.add(const Duration(days: 1));
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _buildDayColumn(d0, isToday: true, scrollable: false),
        const SizedBox(height: 22),
        _buildDayColumn(d1, scrollable: false),
      ],
    );
  }

  Widget _buildBrainDumpColumn() {
    final tasks = widget.controller.tasksForList('brain_dump');
    return Padding(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.psychology, size: 18, color: CadenceColors.accentPink),
              SizedBox(width: 8),
              Text(
                'Brain Dump',
                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
              ),
            ],
          ),
          const SizedBox(height: 12),
          _QuickAddTaskField(
            onSubmitted: (val) => widget.controller.addTask(val, 'brain_dump'),
          ),
          const SizedBox(height: 12),
          Expanded(
            child: ListView.separated(
              itemCount: tasks.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, idx) => _buildTaskCard(tasks[idx]),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDayColumn(DateTime date,
      {bool isToday = false, bool scrollable = true}) {
    final key = widget.controller.dateKey(date);
    final tasks = widget.controller.tasksForList(key);
    final habits = widget.controller.habits;
    final showHabits = isToday && widget.controller.viewFilter != 'tasks';
    final marked = widget.controller.markedHabitsCount(key);

    final content = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                Text(
                  DateFormat('EEE').format(date),
                  style: const TextStyle(
                      fontSize: 16, fontWeight: FontWeight.w700),
                ),
                const SizedBox(width: 6),
                Text(
                  DateFormat('MMM d').format(date),
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: CadenceColors.textSecondary,
                  ),
                ),
                if (isToday) ...[
                  const SizedBox(width: 8),
                  const Text(
                    'Today',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: CadenceColors.accentBlue,
                    ),
                  ),
                ],
              ],
            ),
            if (isToday)
              Text(
                '$marked of ${habits.length} marked',
                style: const TextStyle(
                  fontSize: 12,
                  color: CadenceColors.textSecondary,
                  fontFeatures: [FontFeature.tabularFigures()],
                ),
              ),
          ],
        ),
        const SizedBox(height: 10),
        _QuickAddTaskField(
          onSubmitted: (val) => widget.controller.addTask(val, key),
        ),
        const SizedBox(height: 10),
        if (showHabits)
          ...habits.map(
            (h) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: HabitCard(
                habit: h,
                dateKey: key,
                currentValue: widget.controller.getHabitCount(h.id, key),
                onToggleHeatmap: () =>
                    widget.controller.toggleHeatmapHabit(h.id, key),
                onStepProgress: () =>
                    widget.controller.incrementHabitProgress(h.id, key),
              ),
            ),
          ),
        ...tasks.map(
          (t) => Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: _buildTaskCard(t),
          ),
        ),
      ],
    );

    if (!scrollable) return content;
    return SingleChildScrollView(child: content);
  }

  Widget _buildTaskCard(TaskItem task) {
    return TaskCard(
      task: task,
      isTimerRunning: widget.controller.activeTimerTaskId == task.id,
      onToggleDone: () => widget.controller.toggleTaskDone(task.id),
      onToggleTimer: () => widget.controller.toggleTimer(task.id),
      onOpenDetail: () => _openTaskDetail(task),
      onAddSubtask: (desc) => widget.controller.addSubtask(task.id, desc),
      onUpdateSubtask: (sub) => widget.controller.updateSubtask(task.id, sub),
      onRemoveSubtask: (subId) =>
          widget.controller.removeSubtask(task.id, subId),
      onReorderSubtasks: (o, n) =>
          widget.controller.reorderSubtasks(task.id, o, n),
    );
  }

  void _openTaskDetail(TaskItem task) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: CadenceColors.surfaceCard,
      builder: (_) =>
          TaskDetailSheet(task: task, controller: widget.controller),
    );
  }

  Future<void> _showSearchDialog() async {
    final textController =
        TextEditingController(text: widget.controller.searchQuery);
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Search Tasks'),
        content: TextField(
          controller: textController,
          autofocus: true,
          decoration: const InputDecoration(hintText: 'Filter by title...'),
          onChanged: widget.controller.setSearchQuery,
        ),
        actions: [
          TextButton(
            onPressed: () {
              widget.controller.setSearchQuery('');
              Navigator.pop(ctx);
            },
            child: const Text('Clear'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Done'),
          ),
        ],
      ),
    );
  }

  Future<void> _showCreateHabitDialog() async {
    final titleCtrl = TextEditingController();
    HabitVisualType selectedType = HabitVisualType.heatmap;
    Color selectedColor = CadenceColors.habitOrange;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text('New Habit'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: titleCtrl,
                autofocus: true,
                decoration: const InputDecoration(hintText: 'Habit name'),
              ),
              const SizedBox(height: 14),
              DropdownButtonFormField<HabitVisualType>(
                initialValue: selectedType,
                decoration: const InputDecoration(labelText: 'Tracker Style'),
                items: const [
                  DropdownMenuItem(
                    value: HabitVisualType.heatmap,
                    child: Text('Completion Heatmap'),
                  ),
                  DropdownMenuItem(
                    value: HabitVisualType.barChart,
                    child: Text('Bar Chart (Target Count)'),
                  ),
                  DropdownMenuItem(
                    value: HabitVisualType.sparkline,
                    child: Text('Sparkline Trend'),
                  ),
                ],
                onChanged: (v) {
                  if (v != null) setDialogState(() => selectedType = v);
                },
              ),
              const SizedBox(height: 14),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: CadenceColors.habitPalette.map((color) {
                  final active = color == selectedColor;
                  return GestureDetector(
                    onTap: () => setDialogState(() => selectedColor = color),
                    child: Container(
                      width: 28,
                      height: 28,
                      decoration: BoxDecoration(
                        color: color,
                        shape: BoxShape.circle,
                        border: active
                            ? Border.all(color: Colors.white, width: 2.5)
                            : null,
                      ),
                    ),
                  );
                }).toList(),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () {
                if (titleCtrl.text.trim().isNotEmpty) {
                  widget.controller.addHabit(
                    HabitModel(
                      id: 'h_${DateTime.now().microsecondsSinceEpoch}',
                      title: titleCtrl.text.trim(),
                      iconKey: 'check',
                      colorValue: selectedColor.toARGB32(),
                      visualType: selectedType,
                      targetValue: selectedType == HabitVisualType.heatmap ? 1 : 10,
                      unit: selectedType == HabitVisualType.heatmap ? '' : 'units',
                      historyValues: selectedType == HabitVisualType.heatmap
                          ? const []
                          : const [2, 4, 6, 3, 5, 8, 4, 0],
                    ),
                  );
                }
                Navigator.pop(ctx);
              },
              child: const Text('Create'),
            ),
          ],
        ),
      ),
    );
  }
}

class _QuickAddTaskField extends StatefulWidget {
  final ValueChanged<String> onSubmitted;

  const _QuickAddTaskField({required this.onSubmitted});

  @override
  State<_QuickAddTaskField> createState() => _QuickAddTaskFieldState();
}

class _QuickAddTaskFieldState extends State<_QuickAddTaskField> {
  final _ctrl = TextEditingController();

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: CadenceColors.surfacePanel,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: CadenceColors.borderSubtle),
      ),
      child: Row(
        children: [
          const Icon(Icons.add_circle_outline,
              size: 16, color: CadenceColors.textSecondary),
          const SizedBox(width: 8),
          Expanded(
            child: TextField(
              controller: _ctrl,
              style: const TextStyle(fontSize: 13),
              decoration: const InputDecoration(
                isDense: true,
                border: InputBorder.none,
                hintText: 'Add a task',
                hintStyle: TextStyle(color: CadenceColors.textSecondary),
              ),
              onSubmitted: (val) {
                widget.onSubmitted(val);
                _ctrl.clear();
              },
            ),
          ),
        ],
      ),
    );
  }
}
