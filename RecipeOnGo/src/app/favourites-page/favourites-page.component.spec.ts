import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { FavouritesPageComponent } from './favourites-page.component';
import { setupComponent, TEST_USER } from '../../testing/test-helpers';

describe('FavouritesPageComponent', () => {
  it('should create', async () => {
    const { component, fixture } = await setupComponent(FavouritesPageComponent);
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('asks to log in when there is no session', async () => {
    const { component, alertController, userData } = await setupComponent(FavouritesPageComponent);
    await component.ionViewWillEnter();
    expect(userData.getFavourites).not.toHaveBeenCalled();
    expect(alertController.create).toHaveBeenCalled();
  });

  it('loads favourites of the authenticated user', async () => {
    const { component, userData } = await setupComponent(FavouritesPageComponent, { user: TEST_USER });
    userData.getFavourites.mockResolvedValueOnce([1, 2]);
    await component.ionViewWillEnter();
    const req = TestBed.inject(HttpTestingController).expectOne((r) => r.url.endsWith('/informationBulk'));
    expect(req.request.params.get('ids')).toBe('1,2');
    req.flush([{ id: 1 }, { id: 2 }]);
    expect(component.favouriteRecipes.length).toBe(2);
  });

  it('goDetail navigates to the recipe detail page', async () => {
    const { component } = await setupComponent(FavouritesPageComponent);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const recipe = { id: 123 };
    component.goDetail(recipe);
    expect(navigate).toHaveBeenCalledWith(['/recipe-detail', 123], { state: { data: recipe } });
  });

  it('deleteFavList clears the list', async () => {
    const { component, userData } = await setupComponent(FavouritesPageComponent, { user: TEST_USER });
    component.favouritesIdsList = [1];
    await component.deleteFavList();
    expect(userData.setFavourites).toHaveBeenCalledWith([]);
    expect(component.favouritesIdsList).toEqual([]);
  });
});
