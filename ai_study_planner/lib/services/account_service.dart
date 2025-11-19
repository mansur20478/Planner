import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

/// Service for deleting user account and all user data.
class AccountService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  /// Deletes the user's Firestore data and authentication account.
  Future<void> deleteAccountAndData() async {
    final user = _auth.currentUser;
    if (user == null) throw Exception('No user signed in');
    final userId = user.uid;
    // Delete all user data in Firestore
    final userDoc = _db.collection('users').doc(userId);
    final courses = await userDoc.collection('courses').get();
    for (final course in courses.docs) {
      final tasks = await course.reference.collection('tasks').get();
      for (final task in tasks.docs) {
        await task.reference.delete();
      }
      await course.reference.delete();
    }
    await userDoc.delete();
    // Delete authentication account
    await user.delete();
  }
}
