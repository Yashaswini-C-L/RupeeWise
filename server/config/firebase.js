import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { initializeApp, cert, applicationDefault, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

dotenv.config({ path: new URL('../.env', import.meta.url), quiet: true });

let db = null;
let isFirebaseConnected = false;
let hasAttemptedInit = false;

function resolveCredential() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    return {
      credential: cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
      projectId,
    };
  }

  const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inlineJson) {
    const parsed = JSON.parse(inlineJson);
    return {
      credential: cert(parsed),
      projectId: projectId || parsed.project_id,
    };
  }

  const keyPath =
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (keyPath) {
    const resolvedPath = path.isAbsolute(keyPath) ? keyPath : path.resolve(process.cwd(), keyPath);
    if (fs.existsSync(resolvedPath)) {
      const parsed = JSON.parse(fs.readFileSync(resolvedPath, 'utf-8'));
      return {
        credential: cert(parsed),
        projectId: projectId || parsed.project_id,
      };
    }
  }

  if (process.env.FIREBASE_USE_ADC === 'true' && projectId) {
    return {
      credential: applicationDefault(),
      projectId,
    };
  }

  return null;
}

export function initFirebase() {
  if (hasAttemptedInit) {
    return { db, isFirebaseConnected };
  }
  hasAttemptedInit = true;

  try {
    const resolved = resolveCredential();
    if (!resolved) {
      console.info(
        '[RupeeWise Server] Firebase credentials not configured; running with local scenarios & seeded in-memory stats store.'
      );
      return { db: null, isFirebaseConnected: false };
    }

    const app =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: resolved.credential,
            projectId: resolved.projectId,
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
