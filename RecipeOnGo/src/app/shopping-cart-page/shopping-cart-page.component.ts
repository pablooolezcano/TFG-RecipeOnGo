import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import type { IonInput } from '@ionic/angular/lazy';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { AuthService } from '../services/auth.service';
import { MAX_LIST_ITEMS, UserDataService } from '../services/user-data.service';

@Component({
  selector: 'app-shopping-cart-page',
  templateUrl: './shopping-cart-page.component.html',
  styleUrls: ['./shopping-cart-page.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ShoppingCartPageComponent {

  public alertButtons = [
    {
      text: 'Cancel',
      role: 'cancel',
    },
    {
      text: 'Yes',
      role: 'confirm',
      handler: () => {
        this.deleteList();
      },
    },
  ];
  @ViewChild('ionInputEl', { static: true }) ionInputEl!: IonInput;
  shoppingList: string[] = [];
  inputText: string = "";
  isLogged: boolean = false;

  constructor(private alertController: AlertController, private router: Router, private authService: AuthService,
    private userData: UserDataService) { }

  async ionViewWillEnter(){
    const user = await this.authService.getCurrentUser();
    this.isLogged = !!user;
    if (!user) {
      this.shoppingList = [];
      this.presentNotLoginAlert();
      return;
    }
    await this.getFireDatabaseDoc();
  }

  async getFireDatabaseDoc(){
    try {
      this.shoppingList = await this.userData.getShoppingList();
    } catch (error) {
      this.presentErrorGetFirebaseData();
      console.error(error);
    }
  }

  onInputText(ev: any) {
    const value = ev.target!.value;
    this.ionInputEl.value = this.inputText = value;
  }

  async add_to_database(){
    const item = UserDataService.sanitizeShoppingItem(this.inputText);
    if (!this.isLogged || item === "" || this.shoppingList.length >= MAX_LIST_ITEMS) {
      return;
    }
    await this.saveList([...this.shoppingList, item]);
  }

  async deleteList(){
    await this.saveList([]);
  }

  async deleteListItem(item: string) {
    const index = this.shoppingList.indexOf(item);
    if (index === -1) {
      return;
    }
    const list = [...this.shoppingList];
    list.splice(index, 1);
    await this.saveList(list);
  }

  private async saveList(list: string[]) {
    try {
      await this.userData.setShoppingList(list);
      this.shoppingList = list;
    } catch (error) {
      this.presentErrorGetFirebaseData();
      console.error(error);
    }
  }

  async presentNotLoginAlert() {
    const alert = await this.alertController.create({
      header: "Please register or login",
      subHeader: "This shopping list functionality needs you to have an account",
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
      buttons: ['OK'],
    });
    await alert.present();
  }
}
