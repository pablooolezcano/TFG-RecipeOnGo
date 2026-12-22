import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { LoginPageComponent } from './login-page.component';
import { setupComponent, TEST_USER } from '../../testing/test-helpers';

describe('LoginPageComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(LoginPageComponent);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('logs in through AuthService and clears the password', async () => {
    const { component, fixture, auth } = await setupComponent(LoginPageComponent);
    fixture.detectChanges();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    component.loginEmail = 'user@example.com';
    component.loginPasswd = 'secret-password';
    await component.login();
    expect(auth.login).toHaveBeenCalledWith('user@example.com', 'secret-password');
    expect(component.loginPasswd).toBe('');
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('shows a generic error when the login fails', async () => {
    const { component, fixture, auth, alertController } = await setupComponent(LoginPageComponent);
    fixture.detectChanges();
    auth.login.mockRejectedValueOnce(new Error('auth/user-not-found'));
    component.loginEmail = 'user@example.com';
    component.loginPasswd = 'wrong';
    await component.login();
    expect(alertController.create).toHaveBeenCalledWith(expect.objectContaining({ subHeader: 'Wrong email or password' }));
  });

  it('redirects to home when already logged in', async () => {
    const { component, fixture } = await setupComponent(LoginPageComponent, { user: TEST_USER });
    fixture.detectChanges();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await component.ionViewWillEnter();
    expect(navigate).toHaveBeenCalledWith('/');
  });
});
