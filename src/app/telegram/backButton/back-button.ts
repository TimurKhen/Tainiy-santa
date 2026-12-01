import { Service } from '@angular/core';

@Service()
export class BackButton {
  private backButton: any;
  private tg = (window as any).Telegram?.WebApp;

  constructor() {
    if (this.tg) {
      this.tg.BackButton.show();
    } else {
      console.warn('Telegram WebApp script not detected.');
    }
  }

  get isVisible(): boolean {
    return this.backButton?.isVisible ?? false;
  }

  show(): this {
    this.backButton?.show();
    return this;
  }

  hide(): this {
    this.backButton?.hide();
    return this;
  }

  onClick(callback: Function): this {
    this.backButton?.onClick(callback);
    return this;
  }

  offClick(callback: Function): this {
    this.backButton?.offClick(callback);
    return this;
  }
}
