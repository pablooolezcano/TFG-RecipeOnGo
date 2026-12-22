import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { SearchRecipeComponent } from './search-recipe.component';
import { setupComponent } from '../../testing/test-helpers';

describe('SearchRecipeComponent', () => {
  it('should create and load random recipes', async () => {
    const { component, fixture } = await setupComponent(SearchRecipeComponent);
    fixture.detectChanges();
    const req = TestBed.inject(HttpTestingController).expectOne((r) => r.url.endsWith('/random'));
    req.flush({ recipes: [{ id: 1, title: 'A', image: '' }] });
    expect(component.recipes.length).toBe(1);
    expect(component.existResult).toBe(true);
  });

  it('does not search when the input is empty', async () => {
    const { component, fixture } = await setupComponent(SearchRecipeComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne((r) => r.url.endsWith('/random')).flush({ recipes: [] });
    component.search({ detail: { value: '   ' } });
    http.expectNone((r) => r.url.endsWith('/findByIngredients'));
  });

  it('goDetail navigates to the recipe detail page', async () => {
    const { component } = await setupComponent(SearchRecipeComponent);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const item = { id: 7 };
    component.goDetail(item);
    expect(navigate).toHaveBeenCalledWith(['/recipe-detail', 7], { state: { data: item } });
  });
});
