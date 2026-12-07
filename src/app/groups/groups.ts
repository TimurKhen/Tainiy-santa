import { Component, computed, DestroyRef, effect, inject, OnInit, signal } from '@angular/core';
import { GroupPreview } from './group-preview/group-preview';
import { GroupPlaceholder } from './group-placeholder/group-placeholder';
import { GroupsHeader } from './groups-header/groups-header';
import { RouterLink } from '@angular/router';
import { BackButton } from '../telegram/backButton/back-button';
import { Game } from '../api/games/game';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { MatRipple } from '@angular/material/core';
import { interval, timeout, TimeoutError, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TypeDateService } from './group-preview/type-date-service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [GroupPreview, GroupPlaceholder, GroupsHeader, RouterLink, NgTemplateOutlet, MatRipple],
  selector: 'app-groups',
  styleUrl: './groups.scss',
  templateUrl: './groups.html',
})
export class Groups implements OnInit {
  private destroyRef = inject(DestroyRef);
  private backButton = inject(BackButton);
  private gameService = inject(Game);
  private typeDateService = inject(TypeDateService);
  private now = signal(Date.now());

  treeLoaded = signal(false);

  ngOnInit() {
    this.backButton.hide();
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.now.set(Date.now()));
  }

  groupsResource = rxResource({
    stream: () => this.gameService.getGames().pipe(timeout({ each: 60000 })),
  });

  errorMessage = computed(() => {
    const err = this.groupsResource.error();
    if (!err) return null;

    if (err instanceof TimeoutError) {
      return 'Сервер не ответил за 60 секунд (Timeout).';
    }

    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return 'Нет соединения с сервером (Status 0).';
      }

      if (err.error && typeof err.error === 'object') {
        return (
          err.error.message || err.error.detail || err.error.error || JSON.stringify(err.error) // покажет весь JSON, если поля называются иначе
        );
      }

      if (typeof err.error === 'string' && err.error.trim().length > 0) {
        return err.error;
      }

      return `Ошибка сервера: ${err.status} ${err.statusText}`;
    }

    return err instanceof Error ? err.message : String(err);
  });

  isLoading = this.groupsResource.isLoading;
  hasError = computed(() => !this.isLoading() && !!this.groupsResource.error());

  private retryOnError = effect((onCleanup) => {
    if (!this.hasError()) return;

    const subscription = timer(5000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.groupsResource.reload());

    onCleanup(() => subscription.unsubscribe());
  });
  private groupsList = computed(() =>
    this.groupsResource.hasValue() ? this.groupsResource.value() : [],
  );

  retry() {
    this.groupsResource.reload();
  }

  groups = computed(() => {
    const now = new Date(this.now());
    return this.groupsList().filter((g) => !this.typeDateService.isGroupEnded(g, now));
  });
  endedGroups = computed(() => {
    const now = new Date(this.now());
    return this.groupsList().filter((g) => this.typeDateService.isGroupEnded(g, now));
  });
  haveGroups = computed(() => this.groupsList().length > 0);
  groupCount = computed(() => this.groupsList().length);
}
