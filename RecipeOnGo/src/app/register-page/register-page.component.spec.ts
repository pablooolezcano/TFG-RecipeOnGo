import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { RegisterPageComponent } from './register-page.component';
import { setupComponent } from '../../testing/test-helpers';

describe('RegisterPageComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(RegisterPageComponent);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('rejects short passwords without calling Firebase', async () => {
    const { component, fixture, auth, alertController } = await setupComponent(RegisterPageComponent);
    fixture.detectChanges();
    component.registerEmail = 'user@example.com';
    component.registerPasswd = '123';
    await component.register();
    expect(auth.register).not.toHaveBeenCalled();
    expect(alertController.create).toHaveBeenCalled();
  });

  it('registers the user and goes to the login page', async () => {
    const { component, fixture, auth } = await setupComponent(RegisterPageComponent);
    fixture.detectChanges();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    component.registerName = 'Ana';
    component.registerEmail = 'ana@example.com';
    component.registerPasswd = 'long-enough-password';
    await component.register();
    expect(auth.register).toHaveBeenCalledWith('Ana', 'ana@example.com', 'long-enough-password');
    expect(auth.logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
