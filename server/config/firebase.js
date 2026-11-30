import fs from 'node:fs';
import path from 'node:path';
import { initializeApp, cert, applicationDefault, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

let db = null;
let isFirebaseConnected = false;
let hasAttemptedInit = false;

function resolveCredential() {
  const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inlineJson) {
    return cert(JSON.parse(inlineJson));
  }

  const keyPath =
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (keyPath) {
    const resolvedPath = path.isAbsolute(keyPath) ? keyPath : path.resolve(process.cwd(), keyPath);
    if (fs.existsSync(resolvedPath)) {
      const raw = fs.readFileSync(resolvedPath, 'utf-8');
      return cert(JSON.parse(raw));
    }
  }

  if (process.env.FIREBASE_USE_ADC === 'true' && process.env.FIREBASE_PROJECT_ID) {
    return applicationDefault();
  }

  return null;
}

export function initFirebase() {
  if (hasAttemptedInit) {
    return { db, isFirebaseConnected };
  }
  hasAttemptedInit = true;

  try {
    const credential = resolveCredential();
    if (!credential) {
      console.info(
        '[RupeeWise Server] Firebase credentials not configured; running with local scenarios & seeded in-memory stats store.'
      );
      return { db: null, isFirebaseConnected: false };
    }

    const app =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential,
            projectId: process.env.FIREBASE_PROJECT_ID,
          });

    db = getFirestore(app);
    isFirebaseConnected = true;
    console.info('[RupeeWise Server] Connected to Firebase Firestore.');
  } catch (error) {
    console.warn(
      '[RupeeWise Server] Firebase initialization failed; falling back to local memory store:',
      error.message
    );
    db = null;
    isFirebaseConnected = false;
  }

  return { db, isFirebaseConnected };
}

export function getDb() {
  if (!hasAttemptedInit) {
    return initFirebase();
  }
  return { db, isFirebaseConnected };
}
