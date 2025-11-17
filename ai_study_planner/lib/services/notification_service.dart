import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/data/latest_all.dart' as tz;
import 'package:timezone/timezone.dart' as tz;
import '../models/task_model.dart';

/// Service for managing local notifications for task reminders.
///
/// Handles scheduling notifications for:
/// - Tasks due tomorrow (1 day before)
/// - Tasks due today (morning reminder at 9 AM)
/// - Overdue incomplete tasks
class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FlutterLocalNotificationsPlugin _notifications =
      FlutterLocalNotificationsPlugin();
  bool _initialized = false;

  /// Initializes the notification service with platform-specific settings
  Future<void> initialize() async {
    if (_initialized) return;

    // Initialize timezone data
    tz.initializeTimeZones();

    const androidSettings = AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );

    const initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _notifications.initialize(
      initSettings,
      onDidReceiveNotificationResponse: _onNotificationTapped,
    );

    _initialized = true;
  }

  /// Handles notification tap events
  void _onNotificationTapped(NotificationResponse response) {
    // Can be extended to navigate to specific task/course
    print('Notification tapped: ${response.payload}');
  }

  /// Requests notification permissions (required for iOS)
  Future<bool> requestPermissions() async {
    final android = _notifications.resolvePlatformSpecificImplementation<
        AndroidFlutterLocalNotificationsPlugin>();
    final ios = _notifications.resolvePlatformSpecificImplementation<
        IOSFlutterLocalNotificationsPlugin>();

    if (android != null) {
      await android.requestNotificationsPermission();
    }

    if (ios != null) {
      return await ios.requestPermissions(
        alert: true,
        badge: true,
        sound: true,
      ) ?? false;
    }

    return true;
  }

  /// Schedules notifications for a task based on its due date
  Future<void> scheduleTaskNotifications(TaskModel task) async {
    if (!_initialized) await initialize();
    if (task.dueDate == null || task.id == null) return;

    final now = DateTime.now();
    final dueDate = task.dueDate!;

    // Cancel existing notifications for this task
    await cancelTaskNotifications(task.id!);

    // Don't schedule if task is already complete
    if (task.isCompleted) return;

    // Don't schedule if due date is in the past
    if (dueDate.isBefore(now)) return;

    // Schedule "due tomorrow" notification (24 hours before, at 9 AM)
    final dayBefore = DateTime(
      dueDate.year,
      dueDate.month,
      dueDate.day - 1,
      9,
      0,
    );

    if (dayBefore.isAfter(now)) {
      await _scheduleNotification(
        id: _getNotificationId(task.id!, 'tomorrow'),
        title: '📚 Task Due Tomorrow',
        body: '${task.title} is due tomorrow',
        scheduledDate: dayBefore,
        payload: 'task:${task.id}:tomorrow',
      );
    }

    // Schedule "due today" notification (on due date at 9 AM)
    final dueDay = DateTime(
      dueDate.year,
      dueDate.month,
      dueDate.day,
      9,
      0,
    );

    if (dueDay.isAfter(now)) {
      await _scheduleNotification(
        id: _getNotificationId(task.id!, 'today'),
        title: '⏰ Task Due Today',
        body: '${task.title} is due today!',
        scheduledDate: dueDay,
        payload: 'task:${task.id}:today',
      );
    }
  }

  /// Schedules a notification at a specific date/time
  Future<void> _scheduleNotification({
    required int id,
    required String title,
    required String body,
    required DateTime scheduledDate,
    String? payload,
  }) async {
    const androidDetails = AndroidNotificationDetails(
      'task_reminders',
      'Task Reminders',
      channelDescription: 'Notifications for upcoming task due dates',
      importance: Importance.high,
      priority: Priority.high,
    );

    const iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    try {
      await _notifications.zonedSchedule(
        id,
        title,
        body,
        tz.TZDateTime.from(scheduledDate, tz.local),
        details,
        androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
        uiLocalNotificationDateInterpretation:
            UILocalNotificationDateInterpretation.absoluteTime,
        payload: payload,
      );
    } catch (e) {
      print('Error scheduling notification: $e');
    }
  }

  /// Shows an immediate notification (for testing or overdue tasks)
  Future<void> showImmediateNotification({
    required int id,
    required String title,
    required String body,
    String? payload,
  }) async {
    if (!_initialized) await initialize();

    const androidDetails = AndroidNotificationDetails(
      'task_reminders',
      'Task Reminders',
      channelDescription: 'Notifications for upcoming task due dates',
      importance: Importance.high,
      priority: Priority.high,
    );

    const iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const details = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notifications.show(id, title, body, details, payload: payload);
  }

  /// Cancels all notifications for a specific task
  Future<void> cancelTaskNotifications(String taskId) async {
    await _notifications.cancel(_getNotificationId(taskId, 'tomorrow'));
    await _notifications.cancel(_getNotificationId(taskId, 'today'));
  }

  /// Cancels all pending notifications
  Future<void> cancelAllNotifications() async {
    await _notifications.cancelAll();
  }

  /// Generates a unique notification ID from task ID and type
  int _getNotificationId(String taskId, String type) {
    // Create a hash from taskId and type to get a unique int ID
    final combined = '$taskId:$type';
    return combined.hashCode.abs() % 2147483647; // Max int32 value
  }

  /// Checks for overdue tasks and shows notifications
  Future<void> checkOverdueTasks(List<TaskModel> tasks) async {
    if (!_initialized) await initialize();

    final now = DateTime.now();
    final overdueTasks = tasks.where((task) {
      return task.dueDate != null &&
          task.dueDate!.isBefore(now) &&
          !task.isCompleted;
    }).toList();

    if (overdueTasks.isNotEmpty) {
      await showImmediateNotification(
        id: 999999, // Fixed ID for overdue summary
        title: '⚠️ Overdue Tasks',
        body: 'You have ${overdueTasks.length} overdue task(s)',
        payload: 'overdue',
      );
    }
  }
}
