import { Component, DestroyRef, DOCUMENT, inject, OnInit, Renderer2 } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Location } from '@angular/common';
import { filter } from 'rxjs';
import { Telegram } from './telegram/telegram';
import { BackButton } from './telegram/backButton/back-button';
import { UserService } from './api/user/user';

const HOME_URL = '/'; // change to '/home' etc. if '/' redirects

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private tgService = inject(Telegram);
  private backButton = inject(BackButton);
  private router = inject(Router);
  private location = inject(Location);
  private renderer = inject(Renderer2);
  private document = inject(DOCUMENT);
  private userService = inject(UserService);
  private destroyRef = inject(DestroyRef);

  private backHandler = () => this.goBack();
  private themeHandler = () => this.applyTheme();

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this.currentRoute().backTo) {
          this.backButton.show();
        } else {
          this.backButton.hide();
        }
      });
  }

  private currentRoute() {
    let route = this.router.routerState.snapshot.root;
    let params = { ...route.params };

    while (route.firstChild) {
      route = route.firstChild;
      params = { ...params, ...route.params };
    }

    return { backTo: route.data['backTo'] as string | undefined, params };
  }

  ngOnInit() {
    this.tgService.ready();
    this.tgService.expand();
    this.userService.getMe().subscribe();

    if (!this.tgService.isAvailable) return;
    const tg = this.tgService.tg;

    this.backButton.onClick(this.backHandler);
    tg.onEvent('themeChanged', this.themeHandler);
    this.applyTheme();

    if (tg.isVersionAtLeast('7.7')) {
      tg.disableVerticalSwipes();
    }
    if (tg.isVersionAtLeast('8.0')) {
      tg.requestFullscreen();
      tg.lockOrientation();
    }

    this.destroyRef.onDestroy(() => {
      this.backButton.offClick(this.backHandler);
      tg.offEvent('themeChanged', this.themeHandler);
    });
  }

  private goBack() {
    const { backTo, params } = this.currentRoute();
    if (!backTo) return;

    const url = backTo.replace(/:(\w+)/g, (_, key) => params[key]);
    this.router.navigateByUrl(url, { replaceUrl: true });
  }

  private applyTheme() {
    const root = this.document.documentElement;
    this.renderer.removeClass(root, 'tg-light');
    this.renderer.removeClass(root, 'tg-dark');
    this.renderer.addClass(root, `tg-${this.tgService.tg.colorScheme}`);
  }
}
