import { ShoppingCartPageComponent } from './shopping-cart-page.component';
import { setupComponent, TEST_USER } from '../../testing/test-helpers';

describe('ShoppingCartPageComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(ShoppingCartPageComponent);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('adds a trimmed item to the list', async () => {
    const { component, fixture, userData } = await setupComponent(ShoppingCartPageComponent, { user: TEST_USER });
    fixture.detectChanges();
    userData.getShoppingList.mockResolvedValueOnce(['milk']);
    await component.ionViewWillEnter();
    component.inputText = '  rice  ';
    await component.add_to_database();
    expect(userData.setShoppingList).toHaveBeenCalledWith(['milk', 'rice']);
    expect(component.shoppingList).toEqual(['milk', 'rice']);
  });

  it('does not write anything when not logged in', async () => {
    const { component, fixture, userData } = await setupComponent(ShoppingCartPageComponent);
    fixture.detectChanges();
    await component.ionViewWillEnter();
    component.inputText = 'rice';
    await component.add_to_database();
    expect(userData.setShoppingList).not.toHaveBeenCalled();
  });

  it('deletes one item and the whole list', async () => {
    const { component, fixture, userData } = await setupComponent(ShoppingCartPageComponent, { user: TEST_USER });
    fixture.detectChanges();
    component.shoppingList = ['milk', 'rice'];
    await component.deleteListItem('milk');
    expect(userData.setShoppingList).toHaveBeenLastCalledWith(['rice']);
    await component.deleteList();
    expect(userData.setShoppingList).toHaveBeenLastCalledWith([]);
  });
});
