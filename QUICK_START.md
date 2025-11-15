# 🚀 AI Study Planner - Quick Start Guide

## For Developers/Reviewers

### ⚡ Quick Start (5 minutes)

#### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY
# Place firebase-service-account.json in backend/
npm start
```

Backend runs at: `http://localhost:3000`

#### 2. Flutter App Setup
```bash
cd ai_study_planner
flutter pub get
flutter run
```

### 🔑 Required Credentials

1. **OpenAI API Key**: https://platform.openai.com/api-keys
2. **Firebase Service Account**: Firebase Console > Project Settings > Service Accounts
3. **google-services.json**: Firebase Console (for Android)

### 📂 Project Structure
```
Planner/
├── backend/                    # Node.js + Express + OpenAI
│   ├── index.js               # Main server (335 lines)
│   ├── .env.example           # Environment template
│   └── package.json           # Dependencies
│
├── ai_study_planner/          # Flutter App
│   └── lib/
│       ├── main.dart          # App entry + auth wrapper
│       ├── models/            # TaskModel, CourseModel
│       ├── services/          # Auth, Firestore, API
│       └── screens/           # Login, Home, Planner, Courses, Calendar
│
├── README.md                  # Comprehensive documentation
└── SUBMISSION_CHECKLIST.md    # Complete verification checklist
```

### 🎯 Key Features to Test

1. **Sign in with Google** → See personalized dashboard
2. **Add a course** → Real-time Firestore update
3. **Go to Planner** → Paste syllabus text or upload PDF
4. **Generate tasks** → AI creates structured study plan
5. **Mark tasks complete** → Updates across all screens
6. **Add to Google Calendar** → Opens event creation

### 🔍 Architecture at a Glance

```
Flutter App ─────┬────→ Firebase Auth (Google Sign-In)
                 ├────→ Firestore (Real-time DB)
                 └────→ Backend API
                            ↓
                      OpenAI GPT-4o-mini
                            ↓
                      Firestore (Saves Tasks)
```

### 📊 Data Flow

**Task Generation**:
1. User uploads syllabus (PDF/DOCX/TXT) or pastes text
2. Flutter → Backend API (`/api/generate-tasks-from-file` or `/api/generate-tasks`)
3. Backend → OpenAI (analyzes syllabus)
4. Backend → Firestore (saves tasks to `users/{uid}/courses/{courseId}/tasks`)
5. Flutter → Real-time update via StreamBuilder

### 🧪 Testing Checklist

- [ ] Login works
- [ ] User name displays correctly
- [ ] Add course appears immediately
- [ ] Text syllabus → AI generates tasks
- [ ] File upload → AI generates tasks
- [ ] Tasks appear on Planner screen
- [ ] Mark task complete works
- [ ] Tasks appear on Calendar
- [ ] Add to Google Calendar opens URL
- [ ] Logout returns to login screen

### 📝 Important Notes

**Firestore Structure** (memorize this):
```
users/{userId}/courses/{courseId}/tasks/{taskId}
```

**Special IDs**:
- `planner-global` = course ID for general tasks

**Model**: OpenAI `gpt-4o-mini` (cost-effective)

**Fallbacks**: 
- If no user: `demo-user` (dev only)
- If no displayName: `"User"`

### 🐛 Common Issues

**Backend won't start?**
- Check `.env` has OPENAI_API_KEY
- Verify `firebase-service-account.json` exists
- Ensure port 3000 is free

**Flutter build fails?**
- Run `flutter clean && flutter pub get`
- Check Firebase config files are in place
- Use Android emulator (web has Firebase issues)

**Tasks not appearing?**
- Check backend is running (http://localhost:3000/api/health)
- Verify user is logged in
- Check Firebase console for Firestore data

### 📧 API Endpoints

**Health Check**:
```
GET /api/health
```

**Generate from Text**:
```
POST /api/generate-tasks
Body: { userId, courseId, syllabusText }
```

**Generate from File**:
```
POST /api/generate-tasks-from-file
Form Data: { userId, courseId, syllabus (file) }
```

### 💡 Pro Tips

1. Use Android emulator for testing (most stable)
2. Check `SUBMISSION_CHECKLIST.md` for complete verification
3. All Dart code is documented - read the comments
4. Backend logs are helpful for debugging
5. `flutter analyze` shows any code issues

### 🎓 For Code Review

**What to look for**:
- ✅ Clean code organization
- ✅ Comprehensive error handling
- ✅ Proper null safety
- ✅ Real-time data updates
- ✅ Security (no exposed secrets)
- ✅ Documentation quality

**Files to review first**:
1. `backend/index.js` - API logic
2. `lib/services/firestore_service.dart` - Database operations
3. `lib/services/api_service.dart` - Backend communication
4. `lib/screens/planner_screen.dart` - AI integration
5. `README.md` - Overall understanding

---

**Last Updated**: November 15, 2025  
**Status**: ✅ Production Ready  
**Author**: AI Study Planner Team
