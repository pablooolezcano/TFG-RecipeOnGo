import { HomePage } from './home.page';
import { setupComponent, TEST_USER } from '../../testing/test-helpers';

describe('HomePage', () => {
  it('should create with initial values', async () => {
    const { component, fixture } = await setupComponent(HomePage);
    expect(component).toBeTruthy();
    expect(component.isLogged).toBe(false);
    expect(component.userName).toBe('');
    fixture.detectChanges();
  });

  it('shows the user name when there is an authenticated Firebase user', async () => {
    const { component, fixture } = await setupComponent(HomePage, { user: TEST_USER });
    fixture.detectChanges();
    expect(component.isLogged).toBe(true);
    expect(component.userName).toBe('Test User');
  });

  it('reacts to logout', async () => {
    const { component, fixture, auth } = await setupComponent(HomePage, { user: TEST_USER });
    fixture.detectChanges();
    auth.setUser(null);
    expect(component.isLogged).toBe(false);
  });
});
