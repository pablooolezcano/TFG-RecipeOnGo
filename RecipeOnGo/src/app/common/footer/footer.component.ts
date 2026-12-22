import { ChangeDetectionStrategy, Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { Device } from '@capacitor/device';
import { Keyboard } from '@capacitor/keyboard';
import type { PluginListenerHandle } from '@capacitor/core';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class FooterComponent implements OnInit, OnDestroy {

  isLogged: boolean = false;
  platform: string = "";
  keyboardActive: boolean = false;
  showFooter: boolean = true;
  private userSub?: Subscription;
  private keyboardListeners: PluginListenerHandle[] = [];

  constructor(private authService: AuthService, private zone: NgZone) { }

  ngOnInit() {
    this.userSub = this.authService.user$.subscribe((user) => this.isLogged = !!user);
    this.getDeviceInfo();
  }

  ngOnDestroy() {
    this.userSub?.unsubscribe();
    this.keyboardListeners.forEach((listener) => listener.remove());
    this.keyboardListeners = [];
  }

  async getDeviceInfo() {
    const info = await Device.getInfo();
    this.platform = info.platform;
    this.changeShowFooter();
    if (this.platform !== 'web') {
      await this.listenKeyboard();
    }
  }

  private async listenKeyboard() {
    this.keyboardListeners.push(
      await Keyboard.addListener('keyboardDidShow', () => this.zone.run(() => {
        this.keyboardActive = true;
        this.changeShowFooter();
      })),
      await Keyboard.addListener('keyboardDidHide', () => this.zone.run(() => {
        this.keyboardActive = false;
        this.changeShowFooter();
      })),
    );
  }

  changeShowFooter() {
    this.showFooter = this.platform !== 'web' && !this.keyboardActive;
  }
}
