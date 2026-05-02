import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BowlingGameService } from '../../services/bowling-game.service';
import { FrameComponent } from '../frame/frame.component';
import { RollInputComponent } from '../roll-input/roll-input.component';

@Component({
  selector: 'app-game-board',
  imports: [FrameComponent, RollInputComponent],
  templateUrl: './game-board.component.html',
  styleUrl: './game-board.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GameBoardComponent {
  protected readonly game = inject(BowlingGameService);

  addRoll(pins: number): void {
    this.game.addRoll(pins);
  }

  resetGame(): void {
    this.game.resetGame();
  }
}
