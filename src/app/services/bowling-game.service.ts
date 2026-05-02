import { computed, inject, Injectable, signal } from '@angular/core';
import { BowlingEngineService } from './bowling-engine.service';
import { DisplayFrame } from '../models/bowling.models';

@Injectable({ providedIn: 'root' })
export class BowlingGameService {
  private readonly engine = inject(BowlingEngineService);
  private readonly rolls = signal<number[]>([]);

  readonly frames = computed<DisplayFrame[]>(() =>
    this.engine.buildDisplayFrames(this.rolls())
  );

  readonly currentPosition = computed(() =>
    this.engine.getCurrentPosition(this.rolls())
  );

  readonly isGameOver = computed(() => this.engine.isGameOver(this.rolls()));

  readonly maxPinsForCurrentRoll = computed(() =>
    this.isGameOver() ? 0 : this.engine.getMaxPinsForCurrentRoll(this.rolls())
  );

  readonly totalScore = computed(() => {
    const completed = this.frames().filter(f => f.cumulativeScore !== null);
    return completed.length > 0
      ? completed[completed.length - 1].cumulativeScore
      : 0;
  });

  addRoll(pins: number): void {
    if (!this.isGameOver()) {
      this.rolls.update(current => [...current, pins]);
    }
  }

  resetGame(): void {
    this.rolls.set([]);
  }
}
