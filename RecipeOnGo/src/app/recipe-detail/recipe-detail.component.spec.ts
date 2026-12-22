import { RecipeDetailComponent } from './recipe-detail.component';
import { setupComponent, TEST_USER } from '../../testing/test-helpers';

describe('RecipeDetailComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(RecipeDetailComponent);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('adds and removes the recipe from favourites', async () => {
    const { component, userData } = await setupComponent(RecipeDetailComponent, { user: TEST_USER });
    component.recipeId = 42;
    component.favRecipesList = [1];
    await component.toggleFavorite(new CustomEvent('ionChange', { detail: { checked: true } }));
    expect(userData.setFavourites).toHaveBeenLastCalledWith([1, 42]);
    expect(component.isFavorite).toBe(true);
    await component.toggleFavorite(new CustomEvent('ionChange', { detail: { checked: false } }));
    expect(userData.setFavourites).toHaveBeenLastCalledWith([1]);
    expect(component.isFavorite).toBe(false);
  });
});
