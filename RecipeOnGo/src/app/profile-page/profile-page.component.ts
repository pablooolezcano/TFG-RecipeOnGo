import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { AuthService, MAX_NAME_LENGTH, MIN_PASSWORD_LENGTH } from '../services/auth.service';
import { UserDataService } from '../services/user-data.service';

type PendingAction = 'email' | 'password' | 'delete';

@Component({
  selector: 'app-profile-page',
  templateUrl: './profile-page.component.html',
  styleUrls: ['./profile-page.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ProfilePageComponent {

  public alertButtons1 = [
    {
      text: 'Cancel',
      role: 'cancel',
    },
    {
      text: 'Yes',
      role: 'confirm',
      handler: () => {
        this.logOut();
      },
    },
  ];
  public alertButtons2 = [
    {
      text: 'Cancel',
      role: 'cancel',
    },
    {
      text: 'Yes',
      role: 'confirm',
      handler: () => {
        // Deleting the account is destructive: confirm the user's identity first.
        this.presentReAuthAlert('delete');
      },
    },
  ];
  userName : string | null = "";
  userEmail: string | null = "";
  toastMessage: string = "";

  constructor(private router: Router, private alertController: AlertController, private authService: AuthService, private userData: UserDataService) { }

  async ionViewWillEnter(){
    const user = await this.authService.getCurrentUser();
    if (user) {
      this.userEmail = user.email;
      this.userName = user.displayName;
    } else {
      this.userEmail = "";
      this.userName = "";
      this.presentNotLoginAlert();
    }
  }

  async logOut(){
    try {
      await this.authService.logout();
    } finally {
      this.userEmail = "";
      this.userName = "";
      this.router.navigateByUrl("/home");
    }
  }

  async deleteAccount(){
    this.toastMessage = "account";
    try {
      // Delete the data first, while the user is still authenticated and the
      // Firestore rules allow it, then delete the Firebase user.
      await this.userData.deleteAllUserData();
      await this.authService.deleteAccount();
      this.userEmail = "";
      this.userName = "";
      this.router.navigateByUrl("/");
    } catch (error) {
      console.error('Error deleting account', error);
      this.presentErrorDeletingAccount();
    }
  }

  async updateFirebaseUserName(data: Array<string>){
    const name = AuthService.sanitizeName(data[0]);
    if (name === '') {
      return;
    }
    this.toastMessage = "user name";
    try {
      await this.authService.updateName(name);
      this.presentSuccessUpdateToast();
    } catch (error) {
      console.error('Error updating profile name', error);
      this.presentErrorChangeData();
    }
  }

  async updateFirebaseUserEmail(data: Array<string>){
    const email = (data[0] ?? '').trim();
    if (email === '') {
      return;
    }
    this.toastMessage = "email";
    try {
      await this.authService.requestEmailChange(email);
      this.presentEmailVerificationSent(email);
    } catch (error) {
      console.error('Error updating email', error);
      this.presentErrorChangeData();
    }
  }

  async changePassword(newPassword: string){
    this.toastMessage = "password";
    if ((newPassword ?? '').length < MIN_PASSWORD_LENGTH) {
      this.presentErrorChangeData(`The password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
      return;
    }
    try {
      await this.authService.changePassword(newPassword);
      this.presentSuccessUpdateToast();
    } catch (error) {
      console.error('Error updating password', error);
      this.presentErrorChangeData();
    }
  }

  async reAuthenticateUser(password: string, action: PendingAction){
    try {
      await this.authService.reauthenticate(password ?? '');
    } catch {
      this.presentErrorAuthenticate();
      return;
    }
    if (action === 'email') {
      this.presentChangeEmailAlert();
    } else if (action === 'password') {
      this.presentChangePasswdAlert();
    } else {
      this.deleteAccount();
    }
  }

  presentReAuthEmailAlert() {
    return this.presentReAuthAlert('email');
  }

  presentReAuthPasswordAlert() {
    return this.presentReAuthAlert('password');
  }

  async presentReAuthAlert(action: PendingAction) {
    const reasons: Record<PendingAction, string> = {
      email: 'In order to be able to modify your email',
      password: 'In order to be able to modify your password',
      delete: 'In order to be able to delete your account',
    };
    const alert = await this.alertController.create({
      header: "Please enter your password",
      subHeader: reasons[action],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Authenticate',
          role: 'confirm',
          handler: (data) => {
            this.reAuthenticateUser(data[0], action);
          },
        },
      ],
      inputs: [
        {
          label: 'Password',
          type: 'password',
          placeholder: 'enter your password',
          attributes: { autocomplete: 'current-password', maxlength: 128 },
        },
      ]
    });
    await alert.present();
  }

  async presentChangePasswdAlert() {
    const alert = await this.alertController.create({
      header: "Please enter your new password",
      subHeader: `Minimum ${MIN_PASSWORD_LENGTH} characters`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Change Password',
          role: 'confirm',
          handler: (data) => {
            this.changePassword(data[0]);
          },
        },
      ],
      inputs: [
        {
          type: 'password',
          placeholder: 'New Password',
          attributes: { autocomplete: 'new-password', minlength: MIN_PASSWORD_LENGTH, maxlength: 128 },
        },
      ]
    });
    await alert.present();
  }
  async presentChangeNameAlert() {
    const alert = await this.alertController.create({
      header: "Please enter your updated name",
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Update profile name',
          role: 'confirm',
          handler: (data) => {
            this.updateFirebaseUserName(data);
          },
        },
      ],
      inputs: [
        {
          placeholder: "" + (this.userName ?? ""),
          value: "" + (this.userName ?? ""),
          attributes: { maxlength: MAX_NAME_LENGTH },
        },
      ]
    });
    await alert.present();
  }
  async presentChangeEmailAlert() {
    const alert = await this.alertController.create({
      header: "Please enter your updated email",
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Update profile email',
          role: 'confirm',
          handler: (data) => {
            this.updateFirebaseUserEmail(data);
          },
        },
      ],
      inputs: [
        {
          type: 'email',
          placeholder: "" + (this.userEmail ?? ""),
          value: "" + (this.userEmail ?? ""),
          attributes: { autocomplete: 'email', maxlength: 254 },
        },
      ]
    });
    await alert.present();
  }
  async presentSuccessUpdateToast() {
    const alert = await this.alertController.create({
      header: 'Your ' + this.toastMessage + ' was successfuly updated',
      buttons: [{
        text: 'OK',
        handler: () => {
          if(this.toastMessage == "password"){
            this.logOut();
          }else{
            this.ionViewWillEnter();
          }
        },
      },],
    });
    await alert.present();
  }

  async presentEmailVerificationSent(email: string) {
    const alert = await this.alertController.create({
      header: 'Check your inbox',
      subHeader: 'We have sent a verification link to ' + email,
      message: 'Your email will be changed once you confirm it. You will need to log in again afterwards.',
      buttons: ['OK'],
    });
    await alert.present();
  }

  async presentNotLoginAlert() {
    const alert = await this.alertController.create({
      header: 'You have to login to access to the profile page',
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
        text: 'Go to login page',
        handler: () => {
          this.router.navigateByUrl("/login");
        },
      }],
    });
    await alert.present();
  }
  async presentErrorAuthenticate() {
    const alert = await this.alertController.create({
      header: 'Error trying to Authenticate',
      subHeader: 'Wrong password',
      buttons: ['OK'],
    });
    await alert.present();
  }
  async presentErrorChangeData(message: string = 'Please try again') {
    const alert = await this.alertController.create({
      header: 'An Error ocurred trying to change your ' + this.toastMessage,
      subHeader: message,
      buttons: ['OK'],
    });
    await alert.present();
  }
  async presentErrorDeletingAccount() {
    const alert = await this.alertController.create({
      header: 'An Error ocurred trying to delete your account and your associate data',
      subHeader: 'Please try again',
      buttons: ['OK'],
    });
    await alert.present();
  }
}
