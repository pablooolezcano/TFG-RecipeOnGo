import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { SpooncularApiService } from '../services/spooncular-api.service';
import { AuthService } from '../services/auth.service';
import { UserDataService } from '../services/user-data.service';

@Component({
  selector: 'app-favourites-page',
  templateUrl: './favourites-page.component.html',
  styleUrls: ['./favourites-page.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class FavouritesPageComponent {

  favouritesIdsList: number[] = [];
  favouriteRecipes: any = [];
  public alertButtons = [
    {
      text: 'Cancel',
      role: 'cancel',
    },
    {
      text: 'Yes',
      role: 'confirm',
      handler: () => {
        this.deleteFavList();
      },
    },
  ];
  constructor(private apiService: SpooncularApiService, private router: Router, private alertController: AlertController,
    private authService: AuthService, private userData: UserDataService) { }

  async ionViewWillEnter() {
    const user = await this.authService.getCurrentUser();
    if (!user) {
      this.favouritesIdsList = [];
      this.favouriteRecipes = [];
      this.presentNotLoginAlert();
      return;
    }
    await this.getFireDatabaseDoc();
  }

  async getFireDatabaseDoc() {
    try {
      this.favouritesIdsList = await this.userData.getFavourites();
    } catch (error) {
      this.presentErrorGetFirebaseData();
      console.error(error);
    }
    this.favouriteRecipes = [];
    if (this.favouritesIdsList.length === 0) {
      return;
    }

    this.apiService.getFavouriteRecipes(this.favouritesIdsList.toString()).subscribe({
      next: (response) => {
        this.favouriteRecipes = response;
      },
      error: (error) => {
        if (error.status == 402) {
          this.presentErrorMaxQueries();
        } else {
          this.presentUnexpectedError();
        }
      },
    });
  }
  goDetail(item: any) {
    const navigationExtras: NavigationExtras = {
      state: {
        data: item
      }
    };
    this.router.navigate(['/recipe-detail', item.id], navigationExtras);
  }

  goToSearch() {
    this.router.navigateByUrl("/search-recipe");
  }

  async deleteFavList() {
    this.favouritesIdsList = [];
    this.favouriteRecipes = [];
    try {
      await this.userData.setFavourites([]);
    } catch (error) {
      this.presentErrorGetFirebaseData();
      console.error(error);
    }
  }

  async presentNotLoginAlert() {
    const alert = await this.alertController.create({
      header: "Please register or login",
      subHeader: "This favourites recipes functionality needs you to have an account",
      backdropDismiss: false,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: () => {
            this.router.navigateByUrl("/");
          },
        },
        {
          text: 'Go to Login',
          role: 'confirm',
          handler: () => {
            this.router.navigateByUrl("/login");
          },
        },
      ],
    });
    await alert.present();
  }

  async presentErrorGetFirebaseData() {
    const alert = await this.alertController.create({
      header: 'Data access error',
      subHeader: 'An error has occurred while accessing your data in the database',
      message: 'check internet connection',
      buttons: ['OK'],
    });
    await alert.present();
  }
  async presentErrorMaxQueries() {
    const alert = await this.alertController.create({
      header: 'The maximum number of daily requests has been reached',
      subHeader: 'Tomorrow you will again have prescription requests available',
      buttons: [{
        text: 'OK',
        handler: () => {
          this.router.navigateByUrl("/home");
        },
      },],
    });
    await alert.present();
  }
  async presentUnexpectedError() {
    const alert = await this.alertController.create({
      header: 'An unexpected error has occurred',
      subHeader: 'Please check your Internet connection and try again.',
      buttons: ['OK'],
    });
    await alert.present();
  }
}
