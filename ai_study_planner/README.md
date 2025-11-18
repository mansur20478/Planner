# AI Study Planner

A mobile app that helps students turn their syllabi into actionable study plans using AI. Upload your syllabus, get organized tasks, and track your progress.

## Features

- **Simple Login**: Sign in with Google
- **Course Management**: Add courses and track your progress
- **AI Planning**: Upload syllabi and let AI create your study schedule
- **Calendar Sync**: Export tasks to Google Calendar
- **Progress Tracking**: See how much you've accomplished

## Getting Started

### What You Need

- Flutter SDK (latest stable)
- Dart SDK
- Android Studio or VS Code with Flutter
- An Android device or emulator

### Installation

1. Clone the repo:
```bash
git clone https://github.com/yeabsira-mesfin/Planner.git
cd Planner/ai_study_planner
```

2. Get dependencies:
```bash
flutter pub get
```

3. Run it:
```bash
flutter run
```

## Project Structure

```
lib/
├── main.dart                 # App entry
├── screens/                  # All screens
│   ├── login_screen.dart    # Google sign in
│   ├── home_screen.dart     # Dashboard
│   ├── courses_screen.dart  # Course management
│   ├── planner_screen.dart  # AI task generation
│   └── calendar_screen.dart # Calendar view
├── services/                # Backend stuff
│   └── api_service.dart     # API calls
└── state/                   # App state
    └── auth_state.dart      # Auth management
```

## Current Status

What's working:
- ✅ Google authentication
- ✅ All main screens
- ✅ Course management
- ✅ Task sorting and filtering
- ✅ Calendar integration
- ✅ Real-time updates
- ✅ Firebase backend
- ✅ AI task generation

## Tech Used

- **Flutter** - Mobile framework
- **Firebase** - Backend and auth
- **Material 3** - Modern UI
- **OpenAI** - AI task generation

## License

Private project - not for public use