import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { Device } from '@capacitor/device';
import { Subscription } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class HomePage implements OnInit, OnDestroy {

  userName: string | null = "";
  isLogged: boolean = false;
  platform: string = "";
  private userSub?: Subscription;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.getDeviceInfo();
    this.userSub = this.authService.user$.subscribe((user) => {
      this.isLogged = !!user;
      this.userName = user ? user.displayName : "";
    });
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
  }

  async getDeviceInfo() {
    const info = await Device.getInfo();
    this.platform = info.platform;
  }
}
