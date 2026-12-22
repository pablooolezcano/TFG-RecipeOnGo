import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import type { IonInput } from '@ionic/angular/lazy';
import { AlertController } from '@ionic/angular/lazy';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class LoginPageComponent {

  loginEmail : string = "";
  loginPasswd : string = "";
  isSubmitting: boolean = false;
  @ViewChild('ionInputEl', { static: true }) ionInputEl!: IonInput;
  @ViewChild('ionInputE2', { static: true }) ionInputE2!: IonInput;
  constructor(private router: Router, private alertController: AlertController, private authService: AuthService) { }

  async ionViewWillEnter(){
    if (await this.authService.getCurrentUser()) {
      this.router.navigateByUrl("/");
    }
  }

  onInputEmail(ev: any){
    const value = ev.target!.value;
    this.ionInputEl.value = this.loginEmail = value;
  }
  onInputPassword(ev: any){
    const value = ev.target!.value;
    this.ionInputE2.value = this.loginPasswd = value;
  }

  async login(){
    if (this.isSubmitting) {
      return;
    }
    if (!this.loginEmail.trim() || !this.loginPasswd) {
      this.presentErrorLogin();
      return;
    }
    this.isSubmitting = true;
    try {
      await this.authService.login(this.loginEmail, this.loginPasswd);
      // Do not keep the password in memory once it has been used.
      this.loginPasswd = "";
      this.ionInputE2.value = "";
      this.router.navigateByUrl("/");
    } catch {
      // Generic message on purpose: do not reveal whether the email exists.
      this.presentErrorLogin();
    } finally {
      this.isSubmitting = false;
    }
  }

  async presentErrorLogin() {
    const alert = await this.alertController.create({
      header: 'Error trying to Log In',
      subHeader: 'Wrong email or password',
      buttons: ['OK'],
    });
    await alert.present();
  }
}
