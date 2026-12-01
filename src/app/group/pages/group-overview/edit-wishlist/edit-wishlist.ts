import { Component, ElementRef, inject, input, output, signal, viewChild, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Game } from '../../../../api/games/game';
import { MatRipple } from '@angular/material/core';

@Component({
  selector: 'app-edit-wishlist',
  imports: [FormsModule, MatRipple],
  templateUrl: './edit-wishlist.html',
  styleUrl: './edit-wishlist.scss',
})
export class EditWishlist {
  private gameService = inject(Game);

  groupId = input.required<number>();
  userId = input.required<number>();
  valueInput = input<string>('');

  valueChange = output<string>();
  value = signal('');
  isEditing = signal(false);
  isSaving = signal(false);

  private textareaEl = viewChild.required<ElementRef<HTMLTextAreaElement>>('textareaElement');
  private snapshot = '';

  constructor() {
    effect(() => this.value.set(this.valueInput()));
  }

  protected edit() {
    if (this.isEditing() || this.isSaving()) return;
    this.snapshot = this.value();
    this.isEditing.set(true);
    setTimeout(() => this.textareaEl().nativeElement.focus(), 100);
  }

  protected cancel(event?: Event) {
    event?.stopPropagation();
    this.value.set(this.snapshot);
    this.isEditing.set(false);
  }

  protected save(event?: Event) {
    event?.stopPropagation();
    if (this.isSaving()) return;

    const wishlist = this.value().trim().slice(0, 150);
    this.value.set(wishlist);
    this.isSaving.set(true);

    this.gameService
      .saveWishlist(this.groupId(), this.userId(), wishlist)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.valueChange.emit(wishlist);
          this.snapshot = wishlist;
          this.isEditing.set(false);
        },
        error: () => alert('Не удалось сохранить вишлист'),
      });
  }

  protected scrollToCenter(event: Event) {
    const element = event.target as HTMLElement;
    setTimeout(() => element.scrollIntoView({ block: 'center', behavior: 'smooth' }), 100);
  }
}
