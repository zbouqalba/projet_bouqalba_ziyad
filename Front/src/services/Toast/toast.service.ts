import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private readonly messageSignal = signal<string | null>(null);
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly message = this.messageSignal.asReadonly();

  show(msg: string, durationMs = 2500): void {
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
    }

    this.messageSignal.set(msg);
    this.timeoutId = setTimeout(() => {
      this.messageSignal.set(null);
      this.timeoutId = null;
    }, durationMs);
  }
}
