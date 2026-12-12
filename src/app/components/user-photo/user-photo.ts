import { Component, computed, inject, input, signal } from '@angular/core';
import { Telegram } from '../../telegram/telegram';

export interface PhotoUser {
  id?: number;
  first_name?: string | null;
  last_name?: string | null;
  username?: string | null;
  photo_url?: string | null;
}

const AVATAR_COLORS = [
  '#e17076',
  '#eda86c',
  '#a695e7',
  '#7bc862',
  '#6ec9cb',
  '#65aadd',
  '#ee7aae',
  '#f2a05b',
];

@Component({
  imports: [],
  selector: 'app-user-photo',
  styleUrl: './user-photo.scss',
  templateUrl: './user-photo.html',
  host: { '(click)': 'openTelegramProfile($event)' },
})
export class UserPhoto {
  private tgService = inject(Telegram);

  user = input.required<PhotoUser>();

  private failedUrl = signal<string | null>(null);

  showImage = computed(() => {
    const url = this.user().photo_url;
    return !!url && this.failedUrl() !== url;
  });

  initial = computed(() => {
    const u = this.user();
    const source = (u.first_name || u.last_name || u.username || '?').trim();
    return source.charAt(0).toUpperCase();
  });

  bgColor = computed(() => {
    const u = this.user();
    const key = String(u.id ?? `${u.first_name ?? ''} ${u.last_name ?? ''}`.trim());
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) | 0;
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  });

  onImageError() {
    this.failedUrl.set(this.user().photo_url ?? null);
  }

  openTelegramProfile(event: Event) {
    const username = this.user().username;
    if (!username) return;

    event.preventDefault();
    const url = `https://t.me/${username}`;

    if (this.tgService.webApp === null) {
      window.open(url, '_blank');
    } else {
      this.tgService.tg.openTelegramLink(url);
    }
  }
}
