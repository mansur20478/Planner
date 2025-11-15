# AI Study Planner

An intelligent study planning application that uses AI to generate personalized study tasks from course syllabi. Built with Flutter, Firebase, and OpenAI.

## 🚀 Features

- **AI-Powered Task Generation**: Upload syllabi or paste text, and OpenAI automatically creates structured study tasks
- **Google Authentication**: Secure sign-in with Google accounts
- **Real-time Sync**: Firebase Firestore integration for instant updates across devices
- **Course Management**: Organize tasks by courses with progress tracking
- **Multiple Input Methods**: Support for file uploads (PDF, DOCX, TXT) or direct text input
- **Google Calendar Integration**: Sync your study schedule (Calendar screen)
- **Task Tracking**: Mark tasks as complete and monitor your progress

## 📋 Architecture

```
┌─────────────────┐
│  Flutter App    │
│  (Frontend)     │
└────────┬────────┘
         │
         ├──────────────┐
         │              │
         ▼              ▼
┌─────────────┐  ┌──────────────┐
│  Firebase   │  │  Node.js     │
│  Auth &     │  │  Backend API │
│  Firestore  │  │              │
└─────────────┘  └──────┬───────┘
                        │
                        ▼
                 ┌──────────────┐
                 │   OpenAI     │
                 │   GPT-4o     │
                 │   mini       │
                 └──────────────┘
```

### Firestore Data Structure

```
users/
  {userId}/
    courses/
      {courseId}/
        - name, courseCode, instructor, weeks, tasks count
        tasks/
          {taskId}/
            - title, description, estimatedMinutes
            - week, priority, isCompleted
            - createdAt, dueDate
```

**Special Course IDs**:
- `planner-global`: Used for general tasks not tied to a specific course

## 🛠️ Tech Stack

### Frontend (Flutter)
- **Flutter SDK**: 3.38.1
- **Firebase Auth**: Google Sign-In authentication
- **Cloud Firestore**: Real-time database
- **file_picker**: File upload support
- **desktop_drop**: Drag-and-drop file interface
- **http**: Backend API communication

### Backend (Node.js)
- **Express**: Web server framework
- **OpenAI API**: GPT-4o-mini for task generation
- **Firebase Admin SDK**: Firestore write operations
- **multer**: File upload handling
- **pdf-parse**: PDF text extraction
- **mammoth**: DOCX text extraction

### Cloud Services
- **Firebase**: Authentication and database
- **OpenAI**: AI task generation
- **Google Calendar**: Schedule integration

## 📦 Installation

### Prerequisites
- Flutter SDK (3.0.0 or higher)
- Node.js (14.0 or higher)
- Firebase project with Firestore and Authentication enabled
- OpenAI API key
- Android Studio (for Android development)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the `backend/` directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3000
   ```

4. **Add Firebase service account**:
   - Go to Firebase Console → Project Settings → Service Accounts
   - Generate new private key
   - Save as `firebase-service-account.json` in `backend/` directory
   - ⚠️ **NEVER commit this file to git**

5. **Start the backend server**:
   ```bash
   npm start
   ```
   
   Server will run at `http://localhost:3000`

### Flutter App Setup

1. **Navigate to Flutter app directory**:
   ```bash
   cd ai_study_planner
   ```

2. **Install Flutter dependencies**:
   ```bash
   flutter pub get
   ```

3. **Configure Firebase**:
   - Add your `google-services.json` (Android) to `android/app/`
   - Add your `GoogleService-Info.plist` (iOS) to `ios/Runner/`
   - Update Firebase configuration in `lib/main.dart` if needed

4. **Run the app**:
   
   For Android emulator:
   ```bash
   flutter run
   ```

   For web (note: Firebase web has known compatibility issues):
   ```bash
   flutter run -d chrome
   ```

## 🔑 API Keys and Credentials

You will need to obtain:

1. **OpenAI API Key**: https://platform.openai.com/api-keys
2. **Firebase Project**: https://console.firebase.google.com/
   - Enable Google Sign-In in Authentication
   - Create Firestore database
   - Download service account JSON for backend
   - Download `google-services.json` (Android) or `GoogleService-Info.plist` (iOS)

⚠️ **Security Note**: Never commit API keys or service account files to version control. Use `.env` files and add them to `.gitignore`.

## 🧪 Testing

### Android Emulator
1. Create an Android Virtual Device (AVD) in Android Studio
2. Launch the emulator
3. Run `flutter devices` to verify detection
4. Run `flutter run` to install and launch the app

### Known Issues
- **Web Platform**: Firebase Auth web compatibility issues with firebase_auth_web-5.8.13
- **Windows Desktop**: Requires Visual Studio with "Desktop development with C++" workload
- Recommend using Android emulator or iOS simulator for testing

## 📱 App Screens

1. **Login Screen**: Google Sign-In authentication
2. **Dashboard**: Overview of tasks, courses, and study stats
3. **Planner**: AI task generation from syllabi (text or file upload)
4. **Courses**: Manage courses and view course-specific tasks
5. **Calendar**: Google Calendar integration for scheduling

## 🔄 Workflow

1. **Sign in** with Google account
2. **Navigate to Planner** screen
3. **Upload a syllabus** file (PDF/DOCX/TXT) or paste syllabus text
4. **Click "Generate Study Plan"** - AI analyzes content and creates tasks
5. **View generated tasks** in the Planner or Courses screens
6. **Mark tasks complete** as you work through them
7. **Track progress** on the Dashboard

## 🐛 Troubleshooting

### Backend won't start
- Verify `.env` file exists with `OPENAI_API_KEY`
- Check `firebase-service-account.json` is present and valid
- Ensure port 3000 is not already in use

### Flutter build errors
- Run `flutter clean && flutter pub get`
- Check that Firebase configuration files are in correct locations
- Verify Flutter SDK version with `flutter --version`

### Task generation fails
- Check backend server is running at `http://localhost:3000`
- Verify OpenAI API key is valid and has credits
- Check browser/app can reach localhost (for emulator: use `10.0.2.2:3000`)

### Android build fails
- Ensure Android SDK is installed via Android Studio
- Run `flutter doctor` to check for issues
- Try regenerating platform files: `flutter create --platforms=android .`

## 📄 License

This project is for educational purposes. OpenAI API usage is subject to OpenAI's terms of service.

## 🤝 Contributing

This is a student project. Feel free to fork and experiment!

## 📞 Support

For issues or questions, please refer to:
- Flutter documentation: https://docs.flutter.dev/
- Firebase documentation: https://firebase.google.com/docs
- OpenAI API documentation: https://platform.openai.com/docs

---

**Built with ❤️ using Flutter, Firebase, and OpenAI**
