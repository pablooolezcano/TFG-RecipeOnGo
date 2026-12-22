import { Injectable } from '@angular/core';
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { AuthService } from './auth.service';
import { FirebaseService } from './firebase.service';

export const MAX_LIST_ITEMS = 500;
export const MAX_SHOPPING_ITEM_LENGTH = 50;

const FAVOURITES = 'favourites';
const SHOPPING_LISTS = 'shopping-lists';

/**
 * Firestore access for the signed-in user's own documents.
 * The document id is always the uid of the authenticated Firebase user, never a
 * value read from localStorage, and must match the Firestore security rules
 * (see firestore.rules).
 */
@Injectable({ providedIn: 'root' })
export class UserDataService {
  constructor(private firebase: FirebaseService, private auth: AuthService) {}

  async getFavourites(): Promise<number[]> {
    const snap = await getDoc(this.userDoc(FAVOURITES));
    const ids = snap.exists() ? snap.data()['ids'] : [];
    return Array.isArray(ids) ? ids.filter((id): id is number => Number.isInteger(id)) : [];
  }

  async setFavourites(ids: number[]): Promise<void> {
    const clean = [...new Set(ids.filter((id) => Number.isInteger(id) && id > 0))].slice(0, MAX_LIST_ITEMS);
    await setDoc(this.userDoc(FAVOURITES), { ids: clean });
  }

  async getShoppingList(): Promise<string[]> {
    const snap = await getDoc(this.userDoc(SHOPPING_LISTS));
    const list = snap.exists() ? snap.data()['list'] : [];
    return Array.isArray(list) ? list.filter((item): item is string => typeof item === 'string') : [];
  }

  async setShoppingList(list: string[]): Promise<void> {
    const clean = list
      .map((item) => UserDataService.sanitizeShoppingItem(item))
      .filter((item) => item !== '')
      .slice(0, MAX_LIST_ITEMS);
    await setDoc(this.userDoc(SHOPPING_LISTS), { list: clean });
  }

  /** Removes every document owned by the current user. */
  async deleteAllUserData(): Promise<void> {
    await deleteDoc(this.userDoc(FAVOURITES));
    await deleteDoc(this.userDoc(SHOPPING_LISTS));
  }

  static sanitizeShoppingItem(item: string): string {
    return (item ?? '').trim().slice(0, MAX_SHOPPING_ITEM_LENGTH);
  }

  private userDoc(collection: string) {
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('not-authenticated');
    }
    return doc(this.firebase.db, collection, user.uid);
  }
}
