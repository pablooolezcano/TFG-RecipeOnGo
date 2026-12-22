import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import type { IonInput } from '@ionic/angular/lazy';
import { AlertController } from '@ionic/angular/lazy';
import { AuthService, MIN_PASSWORD_LENGTH } from '../services/auth.service';

@Component({
  selector: 'app-register-page',
  templateUrl: './register-page.component.html',
  styleUrls: ['./register-page.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class RegisterPageComponent {

  readonly minPasswordLength = MIN_PASSWORD_LENGTH;
  registerName : string = "";
  registerEmail: string = "";
  registerPasswd : string = "";
  isSubmitting: boolean = false;
  @ViewChild('ionInputEl', { static: true }) ionInputEl!: IonInput;
  @ViewChild('ionInputE2', { static: true }) ionInputE2!: IonInput;
  @ViewChild('ionInputE3', { static: true }) ionInputE3!: IonInput;
  constructor(private router: Router, private alertController: AlertController, private authService: AuthService) { }

  async ionViewWillEnter(){
    if (await this.authService.getCurrentUser()) {
      this.router.navigateByUrl("/");
    }
  }

  onInputName(ev: any){
    const value = ev.target!.value;
    this.ionInputEl.value = this.registerName = value;
  }
  onInputEmail(ev: any){
    const value = ev.target!.value;
    this.ionInputE2.value = this.registerEmail = value;
  }
  onInputPassword(ev: any){
    const value = ev.target!.value;
    this.ionInputE3.value = this.registerPasswd = value;
  }

  async register(){
    if (this.isSubmitting) {
      return;
    }
    if (this.registerPasswd.length < MIN_PASSWORD_LENGTH) {
      this.presentErrorRegister(`The password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
      return;
    }
    this.isSubmitting = true;
    try {
      await this.authService.register(this.registerName, this.registerEmail, this.registerPasswd);
      // Same behaviour as before: after registering, the user logs in.
      await this.authService.logout();
      this.registerPasswd = "";
      this.ionInputE3.value = "";
      this.router.navigateByUrl("/login");
    } catch {
      this.presentErrorRegister();
    } finally {
      this.isSubmitting = false;
    }
  }

  async presentErrorRegister(message: string = 'Please try again') {
    const alert = await this.alertController.create({
      header: 'Error trying to Register',
      subHeader: message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}
