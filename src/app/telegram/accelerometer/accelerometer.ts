import { Service, signal } from '@angular/core';

const FACE_DOWN = -7;
const FACE_UP = -3;

@Service()
export class Accelerometer {
  private readonly tg = (window as any).Telegram?.WebApp;
  private readonly sensor = this.tg?.Accelerometer;

  readonly isSupported = !!this.sensor && this.tg.isVersionAtLeast('8.0');
  readonly isStarted = signal(false);
  readonly x = signal(0);
  readonly y = signal(0);
  readonly z = signal(0);

  readonly hidden = signal(false);
  private faceDown = false;

  start(refreshRate = 200) {
    if (!this.isSupported || this.isStarted()) return;

    this.tg.onEvent('accelerometerChanged', this.onChanged);
    this.tg.onEvent('accelerometerFailed', this.onFailed);
    this.sensor.start({ refresh_rate: refreshRate }, (started: boolean) =>
      this.isStarted.set(started),
    );
  }

  stop() {
    if (!this.isSupported || !this.isStarted()) return;

    this.sensor.stop(() => this.isStarted.set(false));
    this.tg.offEvent('accelerometerChanged', this.onChanged);
    this.tg.offEvent('accelerometerFailed', this.onFailed);
  }

  private onChanged = () => {
    const { x, y, z } = this.sensor;
    this.x.set(x);
    this.y.set(y);
    this.z.set(z);

    if (!this.faceDown && z < FACE_DOWN) {
      this.faceDown = true;
      this.hidden.update((h) => !h);
    } else if (this.faceDown && z > FACE_UP) {
      this.faceDown = false;
    }
  };

  private onFailed = (e: { error: string }) => {
    console.warn('Accelerometer failed:', e.error);
    this.isStarted.set(false);
  };
}
