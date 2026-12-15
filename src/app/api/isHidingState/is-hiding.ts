import { Service, signal } from '@angular/core';

@Service()
export class IsHiding {
  readonly isHiding = signal<boolean>(false);

  setIsHiding(isHiding: boolean) {
    this.isHiding.set(isHiding);
  }
}
