# AI Study Planner - Mac Setup Guide

Quick guide for running the AI Study Planner on macOS.

## Prerequisites

1. **Flutter SDK** - Install from https://docs.flutter.dev/get-started/install/macos
2. **Xcode** (optional, only if you want to run iOS simulator)
3. **Git** - Usually comes with macOS
4. **Node.js** - Install from https://nodejs.org/ (LTS version)

## Step 1: Clone the Repository

```bash
git clone https://github.com/yeabsira-mesfin/Planner.git
cd Planner
```

## Step 2: Setup Backend Server

The backend generates AI tasks from syllabi.

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```bash
touch .env
nano .env
```

Add this content (replace with your actual OpenAI key):

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

Press `Ctrl+X`, then `Y`, then `Enter` to save.

Download Firebase service account:
- Go to [Firebase Console](https://console.firebase.google.com/)
- Select project → Project Settings → Service Accounts
- Click "Generate new private key"
- Save file as `firebase-service-account.json` in the `backend` folder

Start the backend:

```bash
npm start
```

Leave this terminal window open. The server runs at http://localhost:3000

## Step 3: Setup Flutter App

Open a **new terminal window**:

```bash
cd Planner/ai_study_planner
flutter pub get
```

## Step 4: Run the App

### Option A: macOS Desktop App (Recommended)

```bash
flutter run -d macos
```

The app will launch as a native Mac application.

### Option B: Chrome/Web Browser

```bash
flutter run -d chrome
```

Note: Web version may have some Firebase auth limitations.

### Option C: iOS Simulator (if you have Xcode)

First, start the simulator:

```bash
open -a Simulator
```

Then run:

```bash
flutter run
```

## Troubleshooting

### "Backend not reachable"
- Make sure the backend is running in another terminal
- Check that you see "Server running on port 3000" in the backend terminal
- Try visiting http://localhost:3000/health in your browser

### "Command not found: flutter"
- Restart terminal after installing Flutter
- Or add to PATH: `export PATH="$PATH:$HOME/flutter/bin"` in `~/.zshrc`

### macOS Permission Issues
If you get permission errors:
```bash
chmod +x Planner/ai_study_planner/macos/Flutter/Flutter-Release.xcconfig
```

### Firebase Errors
- Make sure `google-services.json` is in `android/app/` folder
- For iOS, `GoogleService-Info.plist` should be in `ios/Runner/` folder
- For macOS desktop, it uses the same Firebase config from `lib/firebase_options.dart`

## Using the App

1. Sign in with Google
2. Go to "Courses" tab → Add a course
3. Go to "Planner" tab → Select your course
4. Upload a syllabus file or paste syllabus text
5. Click "Generate Study Plan with AI"
6. View tasks in the "Courses" section
7. Check off tasks as you complete them!

## Stopping the App

- App: Press `Q` in the terminal or close the app window
- Backend: Press `Ctrl+C` in the backend terminal

## Tips

- Keep both backend and app terminals open while using
- Backend must be running before generating tasks
- Tasks save to Firebase, so they persist even after closing the app
- Use desktop version for best experience (better file upload)

## Need Help?

Check the main README.md or open an issue on GitHub.
