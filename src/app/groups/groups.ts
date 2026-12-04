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
import { interval, timeout, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TypeDateService } from './group-preview/type-date-service';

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
    interval(1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.now.set(Date.now()));
  }

  private groupsResource = rxResource({
    stream: () => this.gameService.getGames().pipe(timeout({ each: 8000 })),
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
