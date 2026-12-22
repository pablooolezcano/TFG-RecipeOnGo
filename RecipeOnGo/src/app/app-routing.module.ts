import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomePage } from './home/home.page';
import { LoginPageComponent } from './login-page/login-page.component';
import { RegisterPageComponent } from './register-page/register-page.component';
import { SearchRecipeComponent } from './search-recipe/search-recipe.component';
import { ShoppingCartPageComponent } from './shopping-cart-page/shopping-cart-page.component';
import { FavouritesPageComponent } from './favourites-page/favourites-page.component';
import { RecipeDetailComponent } from './recipe-detail/recipe-detail.component';
import { ProfilePageComponent } from './profile-page/profile-page.component';

const routes: Routes = [
  { path: 'home', component: HomePage },
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },
  { path: 'search-recipe', component: SearchRecipeComponent },
  { path: 'shopping-cart', component: ShoppingCartPageComponent },
  { path: 'favourites', component: FavouritesPageComponent },
  { path: 'recipe-detail/:id', component: RecipeDetailComponent },
  { path: 'profile', component: ProfilePageComponent },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
