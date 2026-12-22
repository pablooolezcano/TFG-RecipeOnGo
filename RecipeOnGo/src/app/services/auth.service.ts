import { Injectable } from '@angular/core';
import {
  EmailAuthProvider,
  User,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { BehaviorSubject, Observable } from 'rxjs';
import { FirebaseService } from './firebase.service';

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_NAME_LENGTH = 60;
const LEGACY_UID_KEY = 'user_login_uid';

/**
 * Authentication state now comes from the Firebase session itself instead of a
 * uid copied into localStorage (which could be edited by hand and survived
 * "log out" because signOut() was never called).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userSubject = new BehaviorSubject<User | null>(null);
  readonly user$: Observable<User | null> = this.userSubject.asObservable();

  constructor(private firebase: FirebaseService) {
    // Remove the value stored by older versions of the app.
    localStorage.removeItem(LEGACY_UID_KEY);
    onAuthStateChanged(this.firebase.auth, (user) => this.userSubject.next(user));
  }

  get currentUser(): User | null {
    return this.firebase.auth.currentUser;
  }

  /** Resolves once Firebase has restored the persisted session (if any). */
  async getCurrentUser(): Promise<User | null> {
    await this.firebase.auth.authStateReady();
    return this.firebase.auth.currentUser;
  }

  async login(email: string, password: string): Promise<User> {
    const credential = await signInWithEmailAndPassword(this.firebase.auth, email.trim(), password);
    return credential.user;
  }

  async register(name: string, email: string, password: string): Promise<User> {
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error('weak-password');
    }
    const credential = await createUserWithEmailAndPassword(this.firebase.auth, email.trim(), password);
    await updateProfile(credential.user, { displayName: AuthService.sanitizeName(name) || 'Your Name' });
    return credential.user;
  }

  logout(): Promise<void> {
    return signOut(this.firebase.auth);
  }

  async reauthenticate(password: string): Promise<void> {
    const user = this.requireUser();
    if (!user.email) {
      throw new Error('no-email');
    }
    // Always re-authenticate against the signed-in account's own email.
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
  }

  async updateName(name: string): Promise<void> {
    const displayName = AuthService.sanitizeName(name);
    if (!displayName) {
      throw new Error('empty-name');
    }
    await updateProfile(this.requireUser(), { displayName });
  }

  /**
   * Sends a verification link to the new address; the email is only changed
   * once the user confirms it (updateEmail() is deprecated and allowed an
   * account to be moved to an unverified address).
   */
  async requestEmailChange(newEmail: string): Promise<void> {
    await verifyBeforeUpdateEmail(this.requireUser(), newEmail.trim());
  }

  async changePassword(newPassword: string): Promise<void> {
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new Error('weak-password');
    }
    await updatePassword(this.requireUser(), newPassword);
  }

  async deleteAccount(): Promise<void> {
    await deleteUser(this.requireUser());
  }

  static sanitizeName(name: string | null | undefined): string {
    return (name ?? '').trim().slice(0, MAX_NAME_LENGTH);
  }

  private requireUser(): User {
    const user = this.firebase.auth.currentUser;
    if (!user) {
      throw new Error('not-authenticated');
    }
    return user;
  }
}
