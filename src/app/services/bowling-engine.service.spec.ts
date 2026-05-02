import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BowlingEngineService } from './bowling-engine.service';
import { Frame } from '../models/bowling.models';

const SPEC_GAME_ROLLS = [1, 4, 4, 5, 6, 4, 5, 5, 10, 0, 1, 7, 3, 6, 4, 10, 2, 8, 6];
const SPEC_GAME_CUMULATIVE = [5, 14, 29, 49, 60, 61, 77, 97, 117, 133];

const gutter = (count: number): number[] => Array<number>(count).fill(0);
const strikes = (count: number): number[] => Array<number>(count).fill(10);

const frame = (rolls: number[], isStrike = false, isSpare = false): Frame => ({
  rolls,
  score: null,
  cumulativeScore: null,
  isStrike,
  isSpare,
  isComplete: true,
});

describe('BowlingEngineService', () => {
  let service: BowlingEngineService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BowlingEngineService);
  });

  describe('buildFrames', () => {
    it('should produce 10 empty frames when no rolls have been made', () => {
      const frames = service.buildFrames([]);
      expect(frames).toHaveLength(10);
      frames.forEach(f => {
        expect(f.rolls).toHaveLength(0);
        expect(f.score).toBeNull();
        expect(f.isStrike).toBe(false);
        expect(f.isSpare).toBe(false);
        expect(f.isComplete).toBe(false);
      });
    });

    it('should score 0 for every frame in a gutter game', () => {
      const frames = service.buildFrames(gutter(20));
      frames.forEach(f => expect(f.score).toBe(0));
    });

    it('should detect a strike and score it with two bonus rolls', () => {
      const frames = service.buildFrames([10, 3, 4, ...gutter(14)]);
      expect(frames[0].isStrike).toBe(true);
      expect(frames[0].score).toBe(17);
    });

    it('should detect a spare and score it with one bonus roll', () => {
      const frames = service.buildFrames([7, 3, 5, ...gutter(17)]);
      expect(frames[0].isSpare).toBe(true);
      expect(frames[0].score).toBe(15);
    });

    it('should return null score when bonus rolls for a strike are pending', () => {
      const frames = service.buildFrames([10]);
      expect(frames[0].score).toBeNull();
    });

    it('should return null score when the bonus roll for a spare is pending', () => {
      const frames = service.buildFrames([7, 3]);
      expect(frames[0].score).toBeNull();
    });

    it('should score each normal frame as the sum of two rolls', () => {
      const frames = service.buildFrames([3, 5, 2, 6, ...gutter(16)]);
      expect(frames[0].score).toBe(8);
      expect(frames[1].score).toBe(8);
    });

    it('should score 30 per frame for a perfect game', () => {
      const frames = service.buildFrames(strikes(12));
      for (let i = 0; i < 10; i++) {
        expect(frames[i].score).toBe(30);
      }
    });

    it('should handle a 10th frame spare with bonus roll', () => {
      const frames = service.buildFrames([...gutter(18), 7, 3, 5]);
      expect(frames[9].isSpare).toBe(true);
      expect(frames[9].isComplete).toBe(true);
      expect(frames[9].score).toBe(15);
    });

    it('should handle a 10th frame strike with two bonus rolls', () => {
      const frames = service.buildFrames([...gutter(18), 10, 3, 6]);
      expect(frames[9].isStrike).toBe(true);
      expect(frames[9].isComplete).toBe(true);
      expect(frames[9].score).toBe(19);
    });

    it('should score the specification example game correctly', () => {
      const scores = service.buildFrames(SPEC_GAME_ROLLS).map(f => f.score);
      expect(scores).toEqual([5, 9, 15, 20, 11, 1, 16, 20, 20, 16]);
    });
  });

  describe('addCumulativeScores', () => {
    it('should accumulate frame scores into running totals', () => {
      const frames = service.addCumulativeScores(service.buildFrames(Array(20).fill(3)));
      expect(frames[0].cumulativeScore).toBe(6);
      expect(frames[4].cumulativeScore).toBe(30);
      expect(frames[9].cumulativeScore).toBe(60);
    });

    it('should match the specification example game cumulative scores', () => {
      const cumulatives = service
        .addCumulativeScores(service.buildFrames(SPEC_GAME_ROLLS))
        .map(f => f.cumulativeScore);
      expect(cumulatives).toEqual(SPEC_GAME_CUMULATIVE);
    });

    it('should leave cumulativeScore as null for incomplete frames', () => {
      service.addCumulativeScores(service.buildFrames([])).forEach(f => {
        expect(f.cumulativeScore).toBeNull();
      });
    });

    it('should accumulate 300 for a perfect game', () => {
      const frames = service.addCumulativeScores(service.buildFrames(strikes(12)));
      expect(frames[9].cumulativeScore).toBe(300);
    });
  });

  describe('getCurrentPosition', () => {
    it('should return frame 0 roll 0 at game start', () => {
      expect(service.getCurrentPosition([])).toEqual({
        frameIndex: 0,
        rollInFrame: 0,
        frameStartRollIndex: 0,
      });
    });

    it('should stay on frame 0 roll 1 for the second roll', () => {
      const pos = service.getCurrentPosition([4]);
      expect(pos.frameIndex).toBe(0);
      expect(pos.rollInFrame).toBe(1);
    });

    it('should advance to frame 1 after two normal rolls', () => {
      const pos = service.getCurrentPosition([4, 5]);
      expect(pos.frameIndex).toBe(1);
      expect(pos.rollInFrame).toBe(0);
    });

    it('should advance to frame 1 immediately after a strike', () => {
      const pos = service.getCurrentPosition([10]);
      expect(pos.frameIndex).toBe(1);
      expect(pos.rollInFrame).toBe(0);
    });

    it('should be at frame 9 roll 0 after completing the first 9 frames', () => {
      const pos = service.getCurrentPosition(gutter(18));
      expect(pos.frameIndex).toBe(9);
      expect(pos.rollInFrame).toBe(0);
    });

    it('should be on roll 1 of the 10th frame after one 10th-frame roll', () => {
      const pos = service.getCurrentPosition([...gutter(18), 10]);
      expect(pos.frameIndex).toBe(9);
      expect(pos.rollInFrame).toBe(1);
    });
  });

  describe('getMaxPinsForCurrentRoll', () => {
    it('should allow 10 pins on the first roll of a frame', () => {
      expect(service.getMaxPinsForCurrentRoll([])).toBe(10);
    });

    it('should reduce available pins for the second roll', () => {
      expect(service.getMaxPinsForCurrentRoll([7])).toBe(3);
    });

    it('should allow 10 on the first roll of a new frame after a strike', () => {
      expect(service.getMaxPinsForCurrentRoll([10])).toBe(10);
    });

    it('should allow 10 on the second roll of 10th frame after a strike', () => {
      expect(service.getMaxPinsForCurrentRoll([...gutter(18), 10])).toBe(10);
    });

    it('should limit the second roll of 10th frame to remaining pins', () => {
      expect(service.getMaxPinsForCurrentRoll([...gutter(18), 7])).toBe(3);
    });

    it('should allow 10 on bonus roll after two strikes in 10th frame', () => {
      expect(service.getMaxPinsForCurrentRoll([...gutter(18), 10, 10])).toBe(10);
    });

    it('should limit bonus roll after 10th frame strike followed by non-strike', () => {
      expect(service.getMaxPinsForCurrentRoll([...gutter(18), 10, 7])).toBe(3);
    });
  });

  describe('isGameOver', () => {
    it('should not be over at game start', () => {
      expect(service.isGameOver([])).toBe(false);
    });

    it('should not be over mid-game', () => {
      expect(service.isGameOver(gutter(10))).toBe(false);
    });

    it('should be over after a gutter game (20 rolls)', () => {
      expect(service.isGameOver(gutter(20))).toBe(true);
    });

    it('should be over after a perfect game (12 strikes)', () => {
      expect(service.isGameOver(strikes(12))).toBe(true);
    });

    it('should NOT be over after 10th frame spare without bonus roll', () => {
      expect(service.isGameOver([...gutter(18), 7, 3])).toBe(false);
    });

    it('should be over after 10th frame spare with bonus roll', () => {
      expect(service.isGameOver([...gutter(18), 7, 3, 5])).toBe(true);
    });

    it('should NOT be over after 10th frame strike without bonus rolls', () => {
      expect(service.isGameOver([...gutter(18), 10])).toBe(false);
    });

    it('should NOT be over after 10th frame strike with only one bonus roll', () => {
      expect(service.isGameOver([...gutter(18), 10, 5])).toBe(false);
    });

    it('should be over after 10th frame strike with two bonus rolls', () => {
      expect(service.isGameOver([...gutter(18), 10, 5, 3])).toBe(true);
    });
  });

  describe('getRollDisplayText', () => {
    it('should display X for a strike in a normal frame', () => {
      expect(service.getRollDisplayText(frame([10], true), 0, 0)).toBe('X');
    });

    it('should display / for a spare second roll in a normal frame', () => {
      expect(service.getRollDisplayText(frame([7, 3], false, true), 1, 0)).toBe('/');
    });

    it('should display - for a gutter ball as first roll', () => {
      expect(service.getRollDisplayText(frame([0, 5]), 0, 0)).toBe('-');
    });

    it('should display - for a gutter ball as second roll', () => {
      expect(service.getRollDisplayText(frame([5, 0]), 1, 0)).toBe('-');
    });

    it('should display the pin count for a regular first roll', () => {
      expect(service.getRollDisplayText(frame([7, 2]), 0, 0)).toBe('7');
    });

    it('should display the pin count for a regular second roll', () => {
      expect(service.getRollDisplayText(frame([7, 2]), 1, 0)).toBe('2');
    });

    it('should return empty string for an undefined roll slot', () => {
      expect(service.getRollDisplayText(frame([]), 0, 0)).toBe('');
    });

    it('should display X for the first strike in the 10th frame', () => {
      expect(service.getRollDisplayText(frame([10], true), 0, 9)).toBe('X');
    });

    it('should display X for the second consecutive strike in the 10th frame', () => {
      expect(service.getRollDisplayText(frame([10, 10, 10], true), 1, 9)).toBe('X');
    });

    it('should display / for a spare in the 10th frame', () => {
      expect(service.getRollDisplayText(frame([7, 3], false, true), 1, 9)).toBe('/');
    });

    it('should display pin count for the 10th frame bonus roll', () => {
      expect(service.getRollDisplayText(frame([7, 3, 5], false, true), 2, 9)).toBe('5');
    });

    it('should display - for a gutter bonus roll in the 10th frame', () => {
      expect(service.getRollDisplayText(frame([7, 3, 0], false, true), 2, 9)).toBe('-');
    });
  });

  describe('buildDisplayFrames', () => {
    it('should return 10 display frames for an empty game', () => {
      expect(service.buildDisplayFrames([])).toHaveLength(10);
    });

    it('should have 2 roll slots for normal frames', () => {
      const frames = service.buildDisplayFrames([3, 4, ...gutter(16)]);
      expect(frames[0].rollDisplayTexts).toHaveLength(2);
    });

    it('should have 3 roll slots for a 10th frame spare', () => {
      const frames = service.buildDisplayFrames([...gutter(18), 7, 3, 5]);
      expect(frames[9].rollDisplayTexts).toHaveLength(3);
    });

    it('should have 3 roll slots for a 10th frame strike', () => {
      const frames = service.buildDisplayFrames([...gutter(18), 10, 3, 6]);
      expect(frames[9].rollDisplayTexts).toHaveLength(3);
    });

    it('should produce correct display texts for the specification example game', () => {
      const frames = service.buildDisplayFrames(SPEC_GAME_ROLLS);
      expect(frames[0].rollDisplayTexts).toEqual(['1', '4']);
      expect(frames[2].rollDisplayTexts).toEqual(['6', '/']);
      expect(frames[4].rollDisplayTexts).toEqual(['X', '']);
      expect(frames[5].rollDisplayTexts).toEqual(['-', '1']);
      expect(frames[9].rollDisplayTexts).toEqual(['2', '/', '6']);
    });

    it('should produce X for all 10th frame rolls in a perfect game', () => {
      const frames = service.buildDisplayFrames(strikes(12));
      frames.slice(0, 9).forEach(f => expect(f.rollDisplayTexts[0]).toBe('X'));
      expect(frames[9].rollDisplayTexts).toEqual(['X', 'X', 'X']);
    });

    it('should compute 300 cumulative score for a perfect game', () => {
      const frames = service.buildDisplayFrames(strikes(12));
      expect(frames[9].cumulativeScore).toBe(300);
    });
  });
});
