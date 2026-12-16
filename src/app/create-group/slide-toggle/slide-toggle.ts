import { Component, input, model } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-slide-toggle',
  styleUrl: './slide-toggle.scss',
  templateUrl: './slide-toggle.html',
})
export class SlideToggle {
  readonly checked = model<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string | null>(null);

  protected onToggle(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.checked.set(input.checked);
  }
}
