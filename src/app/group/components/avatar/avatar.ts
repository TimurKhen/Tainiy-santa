import { Component, input, output, computed, signal } from '@angular/core';
import { MeResponse } from '../../../api/user/user';
import { Nickname } from '../../../components/nickname/nickname';
import { UserPhoto } from '../../../components/user-photo/user-photo';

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
  imports: [Nickname, UserPhoto],
  selector: 'app-avatar',
  styleUrl: './avatar.scss',
  templateUrl: './avatar.html',
})
export class Avatar {
  currentUserId = input.required<number>();
  user = input.required<MeResponse>();
  isOwner = input<boolean>(false);
  isOpen = input<boolean>(false);

  toggle = output<void>();
  makeAdmin = output<any>();
  removeUser = output<any>();

  fullName = computed(() => {
    const u = this.user();
    return `${u.first_name ?? ''} ${u.last_name ?? ''}`.trim();
  });
  isCurrentUser = computed(() => this.currentUserId() === this.user().id);

  private failedUrl = signal<string | null>(null);

  onAvatarClick(event: Event) {
    if (!this.isOwner() || this.isCurrentUser()) return;
    event.stopPropagation();
    this.toggle.emit();
  }

  onMakeAdmin(event: Event) {
    event.stopPropagation();
    const ok = window.confirm(`Назначить ${this.fullName()} организатором?`);
    if (!ok) return;
    this.makeAdmin.emit(this.user());
    this.toggle.emit();
  }

  onDelete(event: Event) {
    event.stopPropagation();
    const ok = window.confirm(`Удалить ${this.fullName()} из группы?`);
    if (!ok) return;
    this.removeUser.emit(this.user());
    this.toggle.emit();
  }
}
