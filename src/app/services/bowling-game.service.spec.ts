import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BowlingGameService } from './bowling-game.service';

describe('BowlingGameService', () => {
  let service: BowlingGameService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BowlingGameService);
  });

  describe('initial state', () => {
    it('should have 10 empty frames', () => {
      expect(service.frames()).toHaveLength(10);
      service.frames().forEach(f => expect(f.rolls).toHaveLength(0));
    });

    it('should not be game over', () => {
      expect(service.isGameOver()).toBe(false);
    });

    it('should have a total score of 0', () => {
      expect(service.totalScore()).toBe(0);
    });

    it('should allow up to 10 pins on the first roll', () => {
      expect(service.maxPinsForCurrentRoll()).toBe(10);
    });

    it('should be positioned at frame 0 roll 0', () => {
      expect(service.currentPosition()).toEqual({
        frameIndex: 0,
        rollInFrame: 0,
        frameStartRollIndex: 0,
      });
    });
  });

  describe('addRoll', () => {
    it('should record the first roll in frame 0', () => {
      service.addRoll(5);
      expect(service.frames()[0].rolls[0]).toBe(5);
    });

    it('should reduce maxPins to the remaining pins after the first roll', () => {
      service.addRoll(7);
      expect(service.maxPinsForCurrentRoll()).toBe(3);
    });

    it('should advance to the next frame after two normal rolls', () => {
      service.addRoll(4);
      service.addRoll(5);
      expect(service.currentPosition().frameIndex).toBe(1);
    });

    it('should advance to the next frame immediately after a strike', () => {
      service.addRoll(10);
      expect(service.currentPosition().frameIndex).toBe(1);
    });

    it('should update totalScore after completing a frame', () => {
      service.addRoll(4);
      service.addRoll(3);
      expect(service.totalScore()).toBe(7);
    });

    it('should ignore rolls after the game is over', () => {
      Array(20).fill(0).forEach(() => service.addRoll(0));
      service.addRoll(5);
      const hasNonZeroRoll = service.frames().flatMap(f => f.rolls).some(r => r !== 0);
      expect(hasNonZeroRoll).toBe(false);
    });
  });

  describe('resetGame', () => {
    it('should clear all rolls and return to the initial state', () => {
      service.addRoll(7);
      service.addRoll(3);
      service.resetGame();

      expect(service.frames()[0].rolls).toHaveLength(0);
      expect(service.totalScore()).toBe(0);
      expect(service.isGameOver()).toBe(false);
      expect(service.maxPinsForCurrentRoll()).toBe(10);
      expect(service.currentPosition().frameIndex).toBe(0);
    });
  });

  describe('isGameOver', () => {
    it('should become true after a gutter game (20 rolls)', () => {
      Array(20).fill(0).forEach(() => service.addRoll(0));
      expect(service.isGameOver()).toBe(true);
    });

    it('should become true after a perfect game (12 strikes)', () => {
      Array(12).fill(10).forEach(p => service.addRoll(p));
      expect(service.isGameOver()).toBe(true);
    });

    it('should remain false after only 19 rolls in a normal game', () => {
      Array(19).fill(3).forEach(p => service.addRoll(p));
      expect(service.isGameOver()).toBe(false);
    });

    it('should remain false after 10th frame spare without bonus roll', () => {
      Array(18).fill(0).forEach(() => service.addRoll(0));
      service.addRoll(7);
      service.addRoll(3);
      expect(service.isGameOver()).toBe(false);
    });
  });

  describe('totalScore', () => {
    it('should be 0 for a gutter game', () => {
      Array(20).fill(0).forEach(() => service.addRoll(0));
      expect(service.totalScore()).toBe(0);
    });

    it('should be 300 for a perfect game', () => {
      Array(12).fill(10).forEach(p => service.addRoll(p));
      expect(service.totalScore()).toBe(300);
    });

    it('should be 150 for an all-spare game with 5-pin first rolls', () => {
      Array(21).fill(5).forEach(p => service.addRoll(p));
      expect(service.totalScore()).toBe(150);
    });

    it('should be 133 for the specification example game', () => {
      [1, 4, 4, 5, 6, 4, 5, 5, 10, 0, 1, 7, 3, 6, 4, 10, 2, 8, 6].forEach(p =>
        service.addRoll(p)
      );
      expect(service.totalScore()).toBe(133);
    });
  });
});
