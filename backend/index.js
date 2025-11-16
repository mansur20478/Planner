/**
 * AI Study Planner Backend API
 * 
 * Express server that integrates OpenAI GPT-4o-mini for intelligent task generation
 * from course syllabi. Supports both text input and file uploads (PDF, DOCX, TXT).
 * 
 * Features:
 * - OpenAI-powered task generation with structured JSON output
 * - File upload support with text extraction
 * - Automatic Firestore persistence for user-scoped data
 * - Comprehensive error handling and validation
 * 
 * Environment Variables Required:
 * - OPENAI_API_KEY: Your OpenAI API key for GPT model access
 * - PORT (optional): Server port, defaults to 3000
 * - firebase-service-account.json: Firebase Admin SDK credentials file
 * 
 * Data Structure:
 * Firestore path: users/{userId}/courses/{courseId}/tasks/{taskId}
 * Special courseId: 'planner-global' for unassigned tasks
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');
const OpenAI = require('openai');
const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI client
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    console.log(`[upload] File filter - originalname: ${file.originalname}, mimetype: ${file.mimetype}`);
    
    // Get file extension using path.extname for reliability
    const fileExtension = path.extname(file.originalname).toLowerCase();
    const allowedExtensions = ['.pdf', '.docx', '.doc', '.txt'];
    
    if (allowedExtensions.includes(fileExtension)) {
      console.log(`[upload] File accepted: ${file.originalname} (extension: ${fileExtension})`);
      cb(null, true);
    } else {
      console.log(`[upload] File rejected - unsupported extension: ${fileExtension}. Allowed: ${allowedExtensions.join(', ')}`);
      const error = new Error(`Unsupported file type. Please upload PDF, DOC, DOCX, or TXT files.`);
      error.code = 'UNSUPPORTED_FILE_TYPE';
      cb(error, false);
    }
  }
});

/**
 * Generates study tasks from syllabus text using OpenAI GPT-4o-mini.
 * 
 * Uses structured prompts to ensure consistent JSON output with task fields:
 * - title: Task name/description
 * - description: Detailed task information
 * - estimatedMinutes: Time estimate for completion
 * - week: Course week the task relates to
 * - priority: Task priority level
 * 
 * Model choice: gpt-4o-mini provides cost-effective performance for structured generation.
 * Temperature: 0.7 for creative but consistent task generation.
 * 
 * @param {string} syllabusText - The syllabus content to analyze
 * @returns {Promise<Array>} Array of task objects
 * @throws {Error} If OpenAI API call fails or JSON parsing fails
 */
async function generateTasksFromText(syllabusText) {
  console.log(`[generateTasksFromText] Processing syllabus text (length: ${syllabusText.length})`);

  // Call OpenAI API
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an expert academic advisor helping students plan their study time. When estimating task duration, be realistic and generous:
- Reading assignments: 15-30 minutes per chapter
- Homework assignments: 2-4 hours (120-240 minutes)
- Project work: 4-8 hours (240-480 minutes) 
- Test preparation: 3-5 hours (180-300 minutes)
- Lab work: 2-3 hours (120-180 minutes)
- Research/writing: 4-6 hours (240-360 minutes)
Students need adequate time to understand material deeply, not just rush through it.`
      },
      {
        role: "user",
        content: `Analyze this course syllabus and generate a comprehensive study plan. For each task, provide realistic time estimates that account for actual learning, not just completion.

Syllabus:
${syllabusText}

Return ONLY a JSON array of tasks with this exact structure:
[{
  "title": "Task name",
  "description": "Detailed description of what to do",
  "estimatedMinutes": <realistic number, minimum 60 for homework/assignments>,
  "week": "Week X or specific date",
  "priority": "low" | "medium" | "high"
}]`
      }
    ],
    max_tokens: 2000,
    temperature: 0.7,
  });

  // Extract response text
  const responseText = completion.choices[0].message.content.trim();
  console.log(`[generateTasksFromText] OpenAI response (first 200 chars): ${responseText.slice(0, 200)}`);
  
  // Clean up response to ensure valid JSON
  let cleanedText = responseText;
  if (cleanedText.includes('```json')) {
    cleanedText = cleanedText.replace(/```json/g, '').replace(/```/g, '');
  }
  if (cleanedText.includes('```')) {
    cleanedText = cleanedText.replace(/```/g, '');
  }
  cleanedText = cleanedText.trim();

  // Parse JSON response
  const tasks = JSON.parse(cleanedText);
  
  console.log(`[generateTasksFromText] Successfully generated ${tasks.length} tasks`);
  return tasks;
}

/**
 * Saves generated tasks to Firestore using batch writes.
 * 
 * Firestore structure: users/{userId}/courses/{courseId}/tasks/{taskId}
 * Each task includes serverTimestamp for createdAt field.
 * Also creates/updates the parent course document to ensure it exists.
 * 
 * @param {string} userId - User ID (defaults to 'demo-user')
 * @param {string} courseId - Course ID (defaults to 'planner-global')
 * @param {Array} tasks - Array of task objects
 * @param {string} source - Generation source: 'text' or 'file'
 * @param {string} courseName - Optional course name for display
 * @throws {Error} Logs error but doesn't throw to allow API response even if save fails
 */
async function saveTasksToFirestore(userId, courseId, tasks, source, courseName = null) {
  try {
    // First, check if the course document already exists
    const courseRef = db
      .collection('users')
      .doc(userId)
      .collection('courses')
      .doc(courseId);
    
    const courseDoc = await courseRef.get();
    const courseExists = courseDoc.exists;
    const existingData = courseExists ? courseDoc.data() : {};
    
    // Calculate course statistics from new tasks
    const newTasksCount = tasks.length;
    const maxWeek = Math.max(...tasks.map(t => parseInt(t.week) || 0), 12);
    
    // Calculate total task count (existing + new)
    const existingTasksCount = existingData.tasks || 0;
    const totalTasksCount = existingTasksCount + newTasksCount;
    
    console.log(`[Firestore] Course ${courseId} - Exists: ${courseExists}, Existing tasks: ${existingTasksCount}, New tasks: ${newTasksCount}, Total: ${totalTasksCount}`);
    
    const batch = db.batch();
    
    // Update course document with incremented task count
    const courseData = {
      name: courseName || existingData.name || courseId.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      weeks: Math.max(maxWeek, existingData.weeks || 0),
      tasks: totalTasksCount,
      progressPercent: existingData.progressPercent || 0.0,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    
    // Only set createdAt for new courses
    if (!courseExists) {
      courseData.createdAt = admin.firestore.FieldValue.serverTimestamp();
    }
    
    batch.set(courseRef, courseData, { merge: true });
    
    // Add all tasks to the subcollection
    const tasksCol = courseRef.collection('tasks');

    // Calculate base date for course (assume it starts today)
    const courseStartDate = new Date();
    
    tasks.forEach(task => {
      const docRef = tasksCol.doc();
      
      // Calculate due date based on week number
      let dueDate = null;
      const weekMatch = task.week ? task.week.match(/\d+/) : null;
      if (weekMatch) {
        const weekNumber = parseInt(weekMatch[0]);
        // Set due date to end of that week (Sunday)
        const dueDateCalc = new Date(courseStartDate);
        dueDateCalc.setDate(dueDateCalc.getDate() + (weekNumber * 7) - 1);
        dueDate = admin.firestore.Timestamp.fromDate(dueDateCalc);
      }
      
      const taskData = {
        title: task.title || '',
        description: task.description || '',
        estimatedMinutes: task.estimatedMinutes || 0,
        week: task.week || '',
        priority: task.priority || '',
        courseId: courseId, // Include courseId for consistency with Flutter model
        isCompleted: false, // New tasks start as incomplete
        source,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      
      // Add dueDate if calculated
      if (dueDate) {
        taskData.dueDate = dueDate;
      }
      
      batch.set(docRef, taskData);
    });

    await batch.commit();
    console.log(`[Firestore] Saved course "${courseName || courseId}" with ${tasks.length} tasks for user=${userId}, course=${courseId}, source=${source}`);
  } catch (error) {
    console.error('[Firestore] Error saving tasks:', error.message, error.stack);
    // Don't throw - we want to continue and return tasks even if Firestore save fails
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'ai-study-planner-backend'
  });
});

// Generate tasks from syllabus using OpenAI
app.post('/api/generate-tasks', async (req, res) => {
  try {
    const { userId, courseId, syllabusText, courseName } = req.body;
    
    // Default values for missing userId/courseId
    const resolvedUserId = userId || 'demo-user';
    const resolvedCourseId = courseId || 'planner-global';
    
    console.log(`[/api/generate-tasks] Request received - userId: ${resolvedUserId}, courseId: ${resolvedCourseId}, courseName: ${courseName || 'N/A'}, syllabusLength: ${syllabusText ? syllabusText.length : 0}`);

    if (!syllabusText) {
      return res.status(400).json({ error: 'syllabusText is required' });
    }

    // Use the shared helper function
    const tasks = await generateTasksFromText(syllabusText);
    
    // Save tasks to Firestore with course name
    await saveTasksToFirestore(resolvedUserId, resolvedCourseId, tasks, 'text', courseName);
    
    res.json({ tasks });

  } catch (error) {
    console.error('[/api/generate-tasks] Error:', error.message, error.stack);
    res.status(500).json({ 
      error: 'Failed to generate tasks', 
      details: error.message 
    });
  }
});

// Generate tasks from uploaded file
app.post('/api/generate-tasks-from-file', (req, res) => {
  // Handle multer upload with custom error handling
  upload.single('syllabus')(req, res, async (err) => {
    if (err) {
      console.error('[/api/generate-tasks-from-file] Multer error:', err.message);
      
      if (err.code === 'UNSUPPORTED_FILE_TYPE' || err.message.includes('Unsupported file type')) {
        return res.status(400).json({ 
          error: 'Unsupported file type. Please upload PDF, DOCX, or TXT files.',
          details: err.message
        });
      } else if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ 
          error: 'File too large. Please upload files smaller than 10MB.',
          details: err.message
        });
      } else {
        return res.status(400).json({ 
          error: 'File upload error. Please try again.',
          details: err.message
        });
      }
    }

    try {
      const file = req.file;
      
      // Extract userId and courseId from request body, with defaults
      const userId = req.body?.userId || 'demo-user';
      const courseId = req.body?.courseId || 'planner-global';
      
      if (!file) {
        return res.status(400).json({ error: 'No file uploaded. Please select a PDF, DOC, DOCX, or TXT file.' });
      }

      console.log(`[/api/generate-tasks-from-file] File received - name: ${file.originalname}, size: ${file.size} bytes, type: ${file.mimetype}`);
      console.log(`[/api/generate-tasks-from-file] Request params - userId: ${userId}, courseId: ${courseId}`);

      let syllabusText = '';

      // Extract text based on file extension (more reliable than MIME type)
      const fileExtension = path.extname(file.originalname).toLowerCase();
      console.log(`[/api/generate-tasks-from-file] Processing file with extension: ${fileExtension}`);
      
      try {
        switch (fileExtension) {
          case '.pdf':
            console.log('[/api/generate-tasks-from-file] Processing PDF file...');
            const pdfData = await pdfParse(file.buffer);
            syllabusText = pdfData.text;
            break;

          case '.docx':
            console.log('[/api/generate-tasks-from-file] Processing DOCX file...');
            const docxResult = await mammoth.extractRawText({ buffer: file.buffer });
            syllabusText = docxResult.value;
            break;

          case '.doc':
            console.log('[/api/generate-tasks-from-file] Processing DOC file...');
            return res.status(400).json({ 
              error: 'DOC files are not fully supported. Please convert to DOCX or PDF format for better results.' 
            });

          case '.txt':
            console.log('[/api/generate-tasks-from-file] Processing TXT file...');
            syllabusText = file.buffer.toString('utf8');
            break;

          default:
            return res.status(400).json({ 
              error: `Unsupported file extension: ${fileExtension}. Please upload PDF, DOCX, or TXT files.` 
            });
        }
      } catch (extractionError) {
        console.error('[/api/generate-tasks-from-file] Text extraction error:', extractionError);
        return res.status(500).json({ 
          error: 'Failed to extract text from file. Please ensure the file is not corrupted and try again.' 
        });
      }

      // Clean and validate extracted text
      syllabusText = syllabusText.trim();
      console.log(`[/api/generate-tasks-from-file] Extracted text length: ${syllabusText.length} characters`);
      console.log(`[/api/generate-tasks-from-file] Text preview (first 200 chars): ${syllabusText.slice(0, 200)}`);

      if (!syllabusText || syllabusText.length < 50) {
        return res.status(400).json({ 
          error: 'The uploaded file appears to be empty or contains too little text. Please ensure your syllabus has readable content.' 
        });
      }

      // Use the shared helper function to generate tasks
      const tasks = await generateTasksFromText(syllabusText);
      
      // Extract course name from request body (if provided)
      const courseName = req.body?.courseName;
      
      // Save tasks to Firestore with course document
      await saveTasksToFirestore(userId, courseId, tasks, 'file', courseName);
      
      res.json({ tasks });

    } catch (error) {
      console.error('[/api/generate-tasks-from-file] Error:', error.message, error.stack);
      res.status(500).json({ 
        error: 'Failed to process file and generate tasks', 
        details: error.message 
      });
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log('✅ OpenAI client initialized successfully');
  console.log('🚀 AI Study Planner Backend Server started');
  console.log(`📍 Server running at: http://localhost:${PORT}`);
  console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
  console.log('🤖 OpenAI integration ready');
});