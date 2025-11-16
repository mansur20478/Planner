# AI Study Planner

An AI-powered study planner that helps students organize their coursework and create personalized study schedules.

## Features

- **Smart Authentication**: Sign in with Google for seamless access
- **Course Management**: Add and track multiple courses with progress indicators
- **AI-Powered Planning**: Upload syllabi and get AI-generated study schedules
- **Calendar Integration**: Sync with Google Calendar and other calendar apps
- **Progress Tracking**: Monitor study hours and task completion

## Getting Started

### Prerequisites

- Flutter SDK (latest stable version)
- Dart SDK
- Android Studio / VS Code with Flutter extensions
- Android emulator or physical device for testing

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yeabsira-mesfin/Planner.git
cd Planner/ai_study_planner
```

2. Install dependencies:
```bash
flutter pub get
```

3. Run the app:
```bash
flutter run
```

## Project Structure

```
lib/
├── main.dart                 # App entry point
├── screens/                  # Screen widgets
│   ├── login_screen.dart
│   ├── home_screen.dart
│   ├── courses_screen.dart
│   ├── planner_screen.dart
│   └── calendar_screen.dart
├── widgets/                  # Shared widgets
├── services/                 # API and external services
│   └── api_service.dart
└── state/                   # State management
    └── auth_state.dart
```

## Current Status

This is the initial frontend shell with:
- ✅ Authentication flow (mocked)
- ✅ Bottom navigation
- ✅ All main screens implemented
- ✅ Material 3 design
- ✅ API service structure
- 🚧 Backend integration (coming soon)
- 🚧 Real Firebase authentication
- 🚧 AI syllabus processing

## Technologies Used

- **Flutter** - Cross-platform mobile development
- **Provider** - State management
- **Material 3** - Modern Material Design
- **Firebase** (planned) - Authentication and backend
- **Google Sign-In** - Authentication provider

## Contributing

This project is part of a team development effort. Frontend implementation is handled by the current team member.

## License

This project is private and not licensed for public use.