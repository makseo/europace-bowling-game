import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FrameComponent } from './frame.component';
import { DisplayFrame } from '../../models/bowling.models';

const emptyFrame: DisplayFrame = {
  rolls: [],
  score: null,
  cumulativeScore: null,
  isStrike: false,
  isSpare: false,
  isComplete: false,
  rollDisplayTexts: ['', ''],
};

const strikeFrame: DisplayFrame = {
  rolls: [10],
  score: 30,
  cumulativeScore: 30,
  isStrike: true,
  isSpare: false,
  isComplete: true,
  rollDisplayTexts: ['X'],
};

const spareFrame: DisplayFrame = {
  rolls: [7, 3],
  score: 15,
  cumulativeScore: 20,
  isStrike: false,
  isSpare: true,
  isComplete: true,
  rollDisplayTexts: ['7', '/'],
};

const normalFrame: DisplayFrame = {
  rolls: [4, 5],
  score: 9,
  cumulativeScore: 14,
  isStrike: false,
  isSpare: false,
  isComplete: true,
  rollDisplayTexts: ['4', '5'],
};

describe('FrameComponent', () => {
  let fixture: ComponentFixture<FrameComponent>;
  let component: FrameComponent;

  function setup(frame: DisplayFrame, frameIndex = 0, isActive = false): void {
    fixture = TestBed.createComponent(FrameComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('frame', frame);
    fixture.componentRef.setInput('frameIndex', frameIndex);
    fixture.componentRef.setInput('isActive', isActive);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FrameComponent],
    }).compileComponents();
  });

  it('should create', () => {
    setup(emptyFrame);
    expect(component).toBeTruthy();
  });

  describe('frame number', () => {
    it('should display a 1-indexed frame number', () => {
      setup(emptyFrame, 0);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-number"]').textContent).toContain('1');
    });

    it('should display 10 for the last frame (index 9)', () => {
      setup(emptyFrame, 9);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-number"]').textContent).toContain('10');
    });
  });

  describe('roll display', () => {
    it('should render the correct text for each roll slot', () => {
      setup(normalFrame);
      const rolls = fixture.nativeElement.querySelectorAll('[data-testid="frame-roll"]');
      expect(rolls[0].textContent.trim()).toBe('4');
      expect(rolls[1].textContent.trim()).toBe('5');
    });

    it('should apply the strike CSS class for the X roll', () => {
      setup(strikeFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-roll-strike"]')).toBeTruthy();
    });

    it('should apply the spare CSS class for the / roll', () => {
      setup(spareFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-roll-spare"]')).toBeTruthy();
    });

    it('should not apply the strike class for a non-strike roll', () => {
      setup(normalFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-roll-strike"]')).toBeNull();
    });

    it('should not apply the spare class for a non-spare roll', () => {
      setup(normalFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-roll-spare"]')).toBeNull();
    });
  });

  describe('score display', () => {
    it('should display the cumulative score for a completed frame', () => {
      setup(strikeFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-score"]').textContent.trim()).toBe('30');
    });

    it('should display nothing for a frame with no cumulative score', () => {
      setup(emptyFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame-score"]').textContent.trim()).toBe('');
    });
  });

  describe('CSS state classes', () => {
    it('should apply frame--active when isActive is true', () => {
      setup(emptyFrame, 0, true);
      expect(fixture.nativeElement.querySelector('[data-testid="frame"]').classList).toContain('frame--active');
    });

    it('should not apply frame--active when isActive is false', () => {
      setup(emptyFrame, 0, false);
      expect(fixture.nativeElement.querySelector('[data-testid="frame"]').classList).not.toContain('frame--active');
    });

    it('should apply frame--tenth for frameIndex 9', () => {
      setup(emptyFrame, 9);
      expect(fixture.nativeElement.querySelector('[data-testid="frame"]').classList).toContain('frame--tenth');
    });

    it('should not apply frame--tenth for other frame indices', () => {
      setup(emptyFrame, 5);
      expect(fixture.nativeElement.querySelector('[data-testid="frame"]').classList).not.toContain('frame--tenth');
    });

    it('should apply frame--complete for a completed frame', () => {
      setup(strikeFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame"]').classList).toContain('frame--complete');
    });

    it('should not apply frame--complete for an incomplete frame', () => {
      setup(emptyFrame);
      expect(fixture.nativeElement.querySelector('[data-testid="frame"]').classList).not.toContain(
        'frame--complete'
      );
    });
  });
});
