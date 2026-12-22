import { FooterComponent } from './footer.component';
import { setupComponent, TEST_USER } from '../../../testing/test-helpers';

describe('FooterComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(FooterComponent);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('follows the Firebase session to show the profile link', async () => {
    const { component, fixture, auth } = await setupComponent(FooterComponent, { user: TEST_USER });
    fixture.detectChanges();
    expect(component.isLogged).toBe(true);
    auth.setUser(null);
    expect(component.isLogged).toBe(false);
  });

  it('hides the footer on the web platform and when the keyboard is open', async () => {
    const { component } = await setupComponent(FooterComponent);
    component.platform = 'web';
    component.changeShowFooter();
    expect(component.showFooter).toBe(false);
    component.platform = 'android';
    component.keyboardActive = true;
    component.changeShowFooter();
    expect(component.showFooter).toBe(false);
    component.keyboardActive = false;
    component.changeShowFooter();
    expect(component.showFooter).toBe(true);
  });
});
