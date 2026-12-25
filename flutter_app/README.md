# Cadence — Habit Tracker & Daily Timebox Planner (Flutter iOS & Android)

A cross-platform Flutter application for **iOS** and **Android** combining:
- **Habit Tracking**: 20x6 completion heatmaps, multi-day quantitative bar charts (e.g., Reading `0/20 pages`), and sparkline trend cards (e.g., Drink Water `0 glasses`), plus habit creation/editing.
- **Daily Planner & Brain Dump**: Multi-day task columns (`Today`, `+1`, `+2`) and a collapsible `Brain Dump` backlog list.
- **Expandable Task Cards & Full Task Detail Sheet**: Inline stopwatch timer (`Actual` vs `Estimated` time), `Label` picker, `Repeats` cadence (`Every day`, `Weekdays`, `Weekly`, `Monthly`), `Notes`, and drag-to-reorder `Subtasks`.
- **Hourly Timebox Schedule**: `6AM`–`10PM` + `All Day` timeline to schedule tasks or custom blocks.
- **Local Persistence**: Automatic state saving via `shared_preferences`.

## Running on iOS & Android

```bash
cd flutter_app
flutter pub get
flutter run        # Targets connected iOS Simulator, Android Emulator, or physical device
```

To build release binaries:
```bash
flutter build apk --release   # Android APK
flutter build ios --release   # iOS (requires Xcode on macOS)
```
