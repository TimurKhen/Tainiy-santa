import {
  afterRenderEffect,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { Telegram } from '../../telegram/telegram';
import { InvisibleRemoverPipe } from '../../pipes/invisibleRemover/invisible-remover-pipe';

@Component({
  imports: [],
  selector: 'app-nickname',
  styleUrl: './nickname.scss',
  templateUrl: './nickname.html',
})
export class Nickname implements OnDestroy {
  value = input.required<string | null | undefined>();
  username = input<string>('');
  align = input<'left' | 'right'>('left');
  overflow = signal(false);
  shift = signal(0);
  duration = signal(0);
  private tgService = inject(Telegram);
  private viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private text = viewChild.required<ElementRef<HTMLElement>>('text');
  private resizeObserver?: ResizeObserver;

  private invisibleRemover = new InvisibleRemoverPipe();

  displayValue = computed(() => {
    const value = this.value();
    const cleaned = value ? this.invisibleRemover.transform(value) : '';

    if (cleaned) return cleaned;

    return this.username() ? `@${this.username()}` : '';
  });

  constructor() {
    afterRenderEffect(() => {
      this.displayValue();
      this.align();
      this.measure();

      if (!this.resizeObserver) {
        this.resizeObserver = new ResizeObserver(() => this.measure());
        this.resizeObserver.observe(this.viewport().nativeElement);
        this.resizeObserver.observe(this.text().nativeElement);
      }
    });

    effect(() => {
      if (this.value() === null || this.value() === '') {
      }
    });
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
  }

  openTelegramProfile(event: MouseEvent) {
    if (!this.username()) return;

    event.preventDefault();

    const url = `https://t.me/${this.username()}`;
    if (this.tgService.webApp === null) {
      window.open(url, '_blank');
    } else {
      this.tgService.tg.openTelegramLink(url);
    }
  }

  private measure() {
    const viewportEl = this.viewport().nativeElement;
    const textEl = this.text().nativeElement;

    const viewportWidth = viewportEl.clientWidth;
    const textWidth = textEl.scrollWidth;
    const distance = Math.max(0, textWidth - viewportWidth);

    this.overflow.set(distance > 0);
    this.shift.set(distance);
    this.duration.set(distance / 40 + 3);
  }
}
