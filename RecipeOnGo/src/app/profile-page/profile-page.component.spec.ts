import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ProfilePageComponent } from './profile-page.component';
import { setupComponent, TEST_USER } from '../../testing/test-helpers';

describe('ProfilePageComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(ProfilePageComponent, { user: TEST_USER });
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('loads the user data from the Firebase session', async () => {
    const { component } = await setupComponent(ProfilePageComponent, { user: TEST_USER });
    await component.ionViewWillEnter();
    expect(component.userEmail).toBe('user@example.com');
    expect(component.userName).toBe('Test User');
  });

  it('asks to log in when there is no session', async () => {
    const { component, alertController } = await setupComponent(ProfilePageComponent);
    await component.ionViewWillEnter();
    expect(alertController.create).toHaveBeenCalled();
  });

  it('logOut signs out of Firebase and navigates home', async () => {
    const { component, auth } = await setupComponent(ProfilePageComponent, { user: TEST_USER });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await component.logOut();
    expect(auth.logout).toHaveBeenCalled();
    expect(component.userEmail).toBe('');
    expect(navigate).toHaveBeenCalledWith('/home');
  });

  it('deletes the user data before deleting the account', async () => {
    const { component, auth, userData } = await setupComponent(ProfilePageComponent, { user: TEST_USER });
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const order: string[] = [];
    userData.deleteAllUserData.mockImplementation(async () => { order.push('data'); });
    auth.deleteAccount.mockImplementation(async () => { order.push('account'); });
    await component.deleteAccount();
    expect(order).toEqual(['data', 'account']);
  });

  it('does not continue when re-authentication fails', async () => {
    const { component, auth } = await setupComponent(ProfilePageComponent, { user: TEST_USER });
    auth.reauthenticate.mockRejectedValueOnce(new Error('auth/wrong-password'));
    const deleteSpy = vi.spyOn(component, 'deleteAccount');
    await component.reAuthenticateUser('bad', 'delete');
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it('rejects short new passwords', async () => {
    const { component, auth } = await setupComponent(ProfilePageComponent, { user: TEST_USER });
    await component.changePassword('short');
    expect(auth.changePassword).not.toHaveBeenCalled();
  });
});
