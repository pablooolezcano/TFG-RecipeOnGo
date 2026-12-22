import { Injectable } from '@angular/core';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  getAuth,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import { environment } from '../../environments/environment';

/**
 * Single place where the Firebase SDK is initialised.
 * Previously every component called `initializeApp()` on its own.
 */
@Injectable({ providedIn: 'root' })
export class FirebaseService {
  readonly app: FirebaseApp;
  readonly auth: Auth;
  readonly db: Firestore;

  constructor() {
    this.app = getApps().length ? getApp() : initializeApp(environment.firebaseConfig);
    this.auth = FirebaseService.createAuth(this.app);
    this.db = getFirestore(this.app);
  }

  /**
   * Email/password only: no popup/redirect resolver, so no third-party auth
   * iframe is loaded (smaller attack surface and compatible with the CSP and
   * with the Capacitor WebView).
   */
  private static createAuth(app: FirebaseApp): Auth {
    try {
      return initializeAuth(app, {
        persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      });
    } catch {
      // Already initialised (e.g. several TestBed instances).
      return getAuth(app);
    }
  }
}
