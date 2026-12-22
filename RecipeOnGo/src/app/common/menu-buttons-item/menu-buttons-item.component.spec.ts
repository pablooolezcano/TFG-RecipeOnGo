import { MenuButtonsItemComponent } from './menu-buttons-item.component';
import { setupComponent } from '../../../testing/test-helpers';

describe('MenuButtonsItemComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(MenuButtonsItemComponent);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });
});
