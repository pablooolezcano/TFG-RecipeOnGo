import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SpooncularApiService } from './spooncular-api.service';
import { environment } from '../../environments/environment';

describe('SpooncularApiService', () => {
  let service: SpooncularApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SpooncularApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('gets recipe information and adds the api key as a query parameter', () => {
    const mock = { id: 716429, title: 'Pasta' };
    let result: unknown;
    service.getOneRecipeInfo(716429).subscribe((response) => result = response);

    const req = http.expectOne((r) => r.url === 'https://api.spoonacular.com/recipes/716429/information');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('apiKey')).toBe(environment.spoonacularApiKey);
    req.flush(mock);
    expect(result).toEqual(mock);
  });

  it('encodes user input so it cannot inject extra query parameters', () => {
    service.getRecipes('rice&number=100&apiKey=evil').subscribe();

    const req = http.expectOne((r) => r.url === 'https://api.spoonacular.com/recipes/findByIngredients');
    expect(req.request.params.get('ingredients')).toBe('rice&number=100&apiKey=evil');
    expect(req.request.params.get('number')).toBe('8');
    expect(req.request.params.get('apiKey')).toBe(environment.spoonacularApiKey);
    // '&' is percent-encoded, so the query string still has exactly 3 parameters.
    expect(req.request.urlWithParams).toContain('ingredients=rice%26number');
    expect(req.request.urlWithParams.split('?')[1].split('&').length).toBe(3);
    req.flush([]);
  });

  it('rejects recipe ids that are not positive integers (path injection)', () => {
    expect(() => service.getRecipeIntructions('1/../../users' as unknown as number)).toThrow();
    http.expectNone(() => true);
  });

  it('only sends numeric ids to the bulk endpoint', () => {
    service.getFavouriteRecipes('1,2,abc,3&x=1').subscribe();
    const req = http.expectOne((r) => r.url === 'https://api.spoonacular.com/recipes/informationBulk');
    expect(req.request.params.get('ids')).toBe('1,2');
    req.flush([]);
  });

  it('sanitises numeric filters of the advanced search', () => {
    service.getAdvanceQueryRecipes('chicken', 'egg', 'gluten', -5, NaN, 20, 10).subscribe();
    const req = http.expectOne((r) => r.url === 'https://api.spoonacular.com/recipes/complexSearch');
    expect(req.request.params.get('minCalories')).toBe('0');
    expect(req.request.params.get('maxCalories')).toBe('0');
    expect(req.request.params.get('maxFat')).toBe('20');
    expect(req.request.params.get('includeIngredients')).toBe('chicken');
    req.flush({ results: [], totalResults: 0 });
  });
});
