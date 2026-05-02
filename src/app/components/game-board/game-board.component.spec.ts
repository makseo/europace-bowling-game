import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { GameBoardComponent } from './game-board.component';
import { BowlingGameService } from '../../services/bowling-game.service';
import { RollInputComponent } from '../roll-input/roll-input.component';

describe('GameBoardComponent', () => {
  let fixture: ComponentFixture<GameBoardComponent>;
  let game: BowlingGameService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameBoardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GameBoardComponent);
    game = TestBed.inject(BowlingGameService);
    fixture.detectChanges();
  });

  afterEach(() => {
    game.resetGame();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('scoreboard', () => {
    it('should render all 10 frames', () => {
      expect(fixture.nativeElement.querySelectorAll('[data-testid="frame"]')).toHaveLength(10);
    });

    it('should mark the first frame as active at game start', () => {
      const frames = fixture.nativeElement.querySelectorAll('[data-testid="frame"]');
      expect(frames[0].classList).toContain('frame--active');
    });

    it('should move the active marker to the next frame after completing a frame', () => {
      game.addRoll(3);
      game.addRoll(4);
      fixture.detectChanges();

      const frames = fixture.nativeElement.querySelectorAll('[data-testid="frame"]');
      expect(frames[0].classList).not.toContain('frame--active');
      expect(frames[1].classList).toContain('frame--active');
    });

    it('should display the cumulative score in a completed frame', () => {
      game.addRoll(4);
      game.addRoll(3);
      fixture.detectChanges();

      const scoreEl = fixture.nativeElement.querySelector('[data-testid="frame-score"]');
      expect(scoreEl.textContent.trim()).toBe('7');
    });
  });

  describe('active game state', () => {
    it('should render the roll input', () => {
      expect(fixture.nativeElement.querySelector('app-roll-input')).toBeTruthy();
    });

    it('should not show the game result panel', () => {
      expect(fixture.nativeElement.querySelector('[data-testid="game-result"]')).toBeFalsy();
    });

    it('should show the footer with the current position', () => {
      const footer = fixture.nativeElement.querySelector('[data-testid="game-footer"]');
      expect(footer).toBeTruthy();
      expect(footer.textContent).toContain('Frame 1');
      expect(footer.textContent).toContain('Roll 1');
    });
  });

  describe('game over state', () => {
    beforeEach(() => {
      Array(20).fill(0).forEach(() => game.addRoll(0));
      fixture.detectChanges();
    });

    it('should hide the roll input', () => {
      expect(fixture.nativeElement.querySelector('app-roll-input')).toBeFalsy();
    });

    it('should display the final score', () => {
      const scoreEl = fixture.nativeElement.querySelector('[data-testid="final-score"]');
      expect(scoreEl).toBeTruthy();
      expect(scoreEl.textContent).toContain('0');
    });

    it('should show the New Game button', () => {
      const btn = fixture.nativeElement.querySelector('[data-testid="new-game-button"]');
      expect(btn).toBeTruthy();
      expect(btn.textContent).toContain('New Game');
    });

    it('should hide the footer', () => {
      expect(fixture.nativeElement.querySelector('[data-testid="game-footer"]')).toBeFalsy();
    });
  });

  describe('interactions', () => {
    it('should forward rollSubmitted events from RollInputComponent to the game service', () => {
      const rollInput = fixture.debugElement.query(By.directive(RollInputComponent));
      rollInput.componentInstance.rollSubmitted.emit(7);
      fixture.detectChanges();

      expect(game.frames()[0].rolls[0]).toBe(7);
    });

    it('should reset the game when the New Game button is clicked', () => {
      Array(20).fill(0).forEach(() => game.addRoll(0));
      fixture.detectChanges();

      fixture.nativeElement.querySelector('[data-testid="new-game-button"]').click();
      fixture.detectChanges();

      expect(game.isGameOver()).toBe(false);
      expect(fixture.nativeElement.querySelector('app-roll-input')).toBeTruthy();
    });
  });
});
