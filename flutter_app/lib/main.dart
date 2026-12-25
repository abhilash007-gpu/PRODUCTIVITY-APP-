import 'package:flutter/material.dart';
import 'screens/home_screen.dart';
import 'state/planner_controller.dart';
import 'theme/cadence_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final controller = PlannerController();
  await controller.init();
  runApp(CadenceApp(controller: controller));
}

class CadenceApp extends StatelessWidget {
  final PlannerController controller;

  const CadenceApp({super.key, required this.controller});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Cadence',
      debugShowCheckedModeBanner: false,
      theme: buildCadenceTheme(),
      home: HomeScreen(controller: controller),
    );
  }
}
