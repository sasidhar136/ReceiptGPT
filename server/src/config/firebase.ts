// Firebase Admin Configuration
// In production, import and configure the Firebase Admin SDK:
// import * as admin from 'firebase-admin';
// 
// admin.initializeApp({
//   credential: admin.credential.applicationDefault()
// });

export const firebaseConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID || 'receiptgpt-auth',
  active: false
};

console.log('Firebase auth mock configuration initialized.');
