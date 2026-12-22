import { UserDataService, MAX_SHOPPING_ITEM_LENGTH } from './user-data.service';
import { AuthService, MAX_NAME_LENGTH } from './auth.service';

describe('UserDataService helpers', () => {
  it('trims and limits shopping list items', () => {
    expect(UserDataService.sanitizeShoppingItem('  rice  ')).toBe('rice');
    expect(UserDataService.sanitizeShoppingItem('x'.repeat(200)).length).toBe(MAX_SHOPPING_ITEM_LENGTH);
  });
});

describe('AuthService helpers', () => {
  it('trims and limits display names', () => {
    expect(AuthService.sanitizeName('  Ana  ')).toBe('Ana');
    expect(AuthService.sanitizeName(null)).toBe('');
    expect(AuthService.sanitizeName('a'.repeat(500)).length).toBe(MAX_NAME_LENGTH);
  });
});
