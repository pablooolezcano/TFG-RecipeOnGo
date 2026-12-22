import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

const API_URL = 'https://api.spoonacular.com/recipes';
const MAX_QUERY_LENGTH = 200;

@Injectable({
  providedIn: 'root'
})
export class SpooncularApiService {

  constructor(private http: HttpClient) { }

  // recipes by ingredients:
  getRecipes(ingredients: string): Observable<any> {
    return this.get('/findByIngredients', { ingredients: SpooncularApiService.text(ingredients), number: 8 });
  }

  getOneRecipeInfo(id: number): Observable<any> {
    return this.get(`/${SpooncularApiService.recipeId(id)}/information`);
  }

  //Get Analyzed Recipe Instructions
  getRecipeIntructions(id: number): Observable<any> {
    return this.get(`/${SpooncularApiService.recipeId(id)}/analyzedInstructions`);
  }

  getFavouriteRecipes(ids: string): Observable<any> {
    const cleanIds = ids.split(',').map((id) => id.trim()).filter((id) => /^\d+$/.test(id)).join(',');
    return this.get('/informationBulk', { ids: cleanIds });
  }

  getRandomRecipes(): Observable<any> {
    return this.get('/random', { number: 4 });
  }

  getAdvanceQueryRecipes(includedIngredients: string, excludedIngredients: string, intolerances: string, minCalories: number, maxCalories: number, maxFat: number, minProtein: number): Observable<any> {
    return this.get('/complexSearch', {
      includeIngredients: SpooncularApiService.text(includedIngredients),
      excludeIngredients: SpooncularApiService.text(excludedIngredients),
      intolerances: SpooncularApiService.text(intolerances),
      maxCalories: SpooncularApiService.num(maxCalories),
      minCalories: SpooncularApiService.num(minCalories),
      maxFat: SpooncularApiService.num(maxFat),
      minProtein: SpooncularApiService.num(minProtein),
      number: 4,
      addRecipeInformation: true,
    });
  }

  /**
   * Query parameters are always URL-encoded through HttpParams. Before, user
   * input was concatenated into the URL, so a search such as
   * "rice&number=100" could inject extra parameters.
   */
  private get(path: string, params: Record<string, string | number | boolean> = {}): Observable<any> {
    const httpParams = new HttpParams({ fromObject: { ...params, apiKey: environment.spoonacularApiKey } });
    return this.http.get(API_URL + path, { params: httpParams });
  }

  private static text(value: unknown): string {
    return String(value ?? '').trim().slice(0, MAX_QUERY_LENGTH);
  }

  private static num(value: unknown): number {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? Math.min(n, 100000) : 0;
  }

  private static recipeId(id: unknown): number {
    const n = Number(id);
    if (!Number.isInteger(n) || n <= 0) {
      throw new Error('Invalid recipe id');
    }
    return n;
  }
}
