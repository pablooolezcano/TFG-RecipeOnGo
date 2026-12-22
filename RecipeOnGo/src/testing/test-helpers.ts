import { CUSTOM_ELEMENTS_SCHEMA, Provider, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AlertController } from '@ionic/angular/lazy';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../app/services/auth.service';
import { UserDataService } from '../app/services/user-data.service';

export interface FakeUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export function createAuthServiceMock(user: FakeUser | null = null) {
  const subject = new BehaviorSubject<FakeUser | null>(user);
  return {
    user$: subject.asObservable(),
    get currentUser() { return subject.value; },
    setUser: (u: FakeUser | null) => subject.next(u),
    getCurrentUser: vi.fn(async () => subject.value),
    login: vi.fn(async () => subject.value),
    register: vi.fn(async () => subject.value),
    logout: vi.fn(async () => subject.next(null)),
    reauthenticate: vi.fn(async () => undefined),
    updateName: vi.fn(async () => undefined),
    requestEmailChange: vi.fn(async () => undefined),
    changePassword: vi.fn(async () => undefined),
    deleteAccount: vi.fn(async () => undefined),
  };
}

export function createUserDataServiceMock() {
  return {
    getFavourites: vi.fn(async () => [] as number[]),
    setFavourites: vi.fn(async () => undefined),
    getShoppingList: vi.fn(async () => [] as string[]),
    setShoppingList: vi.fn(async () => undefined),
    deleteAllUserData: vi.fn(async () => undefined),
  };
}

export function createAlertControllerMock() {
  const alert = { present: vi.fn(async () => undefined) };
  return { create: vi.fn(async () => alert), alert };
}

/**
 * Configures a TestBed for a page component with Firebase, Ionic overlays and
 * HTTP replaced by test doubles (no network access in unit tests).
 */
export async function setupComponent<T>(component: Type<T>, options: { user?: FakeUser | null; providers?: Provider[] } = {}) {
  const auth = createAuthServiceMock(options.user ?? null);
  const userData = createUserDataServiceMock();
  const alertController = createAlertControllerMock();
  await TestBed.configureTestingModule({
    declarations: [component],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: AuthService, useValue: auth },
      { provide: UserDataService, useValue: userData },
      { provide: AlertController, useValue: alertController },
      ...(options.providers ?? []),
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(component);
  return { fixture, component: fixture.componentInstance, auth, userData, alertController };
}

export const TEST_USER: FakeUser = { uid: 'uid-123', email: 'user@example.com', displayName: 'Test User' };
