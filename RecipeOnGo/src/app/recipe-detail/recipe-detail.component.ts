import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { SpooncularApiService } from '../services/spooncular-api.service';
import { AuthService } from '../services/auth.service';
import { UserDataService } from '../services/user-data.service';

@Component({
  selector: 'app-recipe-detail',
  templateUrl: './recipe-detail.component.html',
  styleUrls: ['./recipe-detail.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RecipeDetailComponent implements OnInit {

  recipeTitle: string = "";
  imageUrl: string = "";
  missingIngredients: any = [];
  usedIngredients: any = [];
  extendedIngredients: any = [];
  advancedRecipeInfo: any = [];
  caloriesInfo: string = "";
  fatsInfo: string = "";
  proteinsInfo: string = "";
  navFromFavs: boolean = false;
  navFromAdvanceSearch: boolean = false;
  recipeIntructions: any;
  recipeId: number = 0;
  favRecipesList: number[] = [];
  isFavorite: boolean = false;
  isLogged: boolean = false;

  constructor(private router: Router, private apiService: SpooncularApiService, private alertController: AlertController,
    private authService: AuthService, private userData: UserDataService) { }

  ngOnInit() {
    this.extendedIngredients = [];
    this.usedIngredients = [];
    const navigation = this.router.currentNavigation();
    if (navigation && navigation.extras.state) {
      const data = navigation.extras.state['data'];

      this.recipeId = Number(data.id);
      this.recipeTitle = data.title;
      this.imageUrl = data.image;

      if (data.extendedIngredients) {
        this.extendedIngredients = data.extendedIngredients;
        this.recipeIntructions = data.analyzedInstructions?.[0]?.steps ?? [];
        this.navFromFavs = true;
      } else if (data.usedIngredients) {
        this.missingIngredients = data.missedIngredients;
        this.usedIngredients = data.usedIngredients;
        //GET RECIPE INSTRUCTIONS
        this.apiService.getRecipeIntructions(this.recipeId).subscribe(
          (response) => {
            this.recipeIntructions = Array.isArray(response) ? response[0]?.steps ?? [] : [];
          },
        );
      } else if (data.nutrition) {
        this.navFromAdvanceSearch = true;
        this.apiService.getOneRecipeInfo(this.recipeId).subscribe((response) => {
          this.advancedRecipeInfo = response;
          this.extendedIngredients = this.advancedRecipeInfo.extendedIngredients;
        });
        this.caloriesInfo = this.nutrient(data, 'Calories');
        this.proteinsInfo = this.nutrient(data, 'Protein');
        this.fatsInfo = this.nutrient(data, 'Fat');
        this.recipeIntructions = data.analyzedInstructions?.[0]?.steps ?? [];
      }
      this.getFireDatabaseDoc();
    }
  }

  private nutrient(data: any, name: string): string {
    const amount = data.nutrition?.nutrients?.find((nutrient: any) => nutrient.name === name)?.amount;
    return typeof amount === 'number' ? amount.toFixed(1) : '';
  }

  async getFireDatabaseDoc(){
    const user = await this.authService.getCurrentUser();
    this.isLogged = !!user;
    if (!user) {
      return;
    }
    try {
      this.favRecipesList = await this.userData.getFavourites();
      this.isFavorite = this.favRecipesList.includes(this.recipeId);
    } catch (error) {
      this.presentErrorGetFirebaseData();
      console.error(error);
    }
  }

  async toggleFavorite(event: CustomEvent<{ checked: boolean }>) {
    const checked = event.detail.checked;
    const favourites = new Set(this.favRecipesList);
    if (checked) {
      favourites.add(this.recipeId);
    } else {
      favourites.delete(this.recipeId);
    }
    try {
      await this.userData.setFavourites([...favourites]);
      this.favRecipesList = [...favourites];
      this.isFavorite = checked;
    } catch (error) {
      this.isFavorite = !checked;
      this.presentErrorGetFirebaseData();
      console.error(error);
    }
  }

  async presentErrorGetFirebaseData() {
    const alert = await this.alertController.create({
      header: 'Data access error',
      subHeader: 'An error has occurred while accessing your data in the database',
      buttons: ['OK'],
    });
    await alert.present();
  }
}
