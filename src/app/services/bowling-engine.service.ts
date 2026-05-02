import { Injectable } from '@angular/core';
import { CurrentPosition, DisplayFrame, Frame } from '../models/bowling.models';

@Injectable({ providedIn: 'root' })
export class BowlingEngineService {

  buildDisplayFrames(rolls: number[]): DisplayFrame[] {
    const frames = this.buildFrames(rolls);
    const withScores = this.addCumulativeScores(frames);
    return withScores.map((frame, frameIndex) => {
      const slotCount = frameIndex === 9 && (frame.isStrike || frame.isSpare) ? 3 : 2;
      const rollDisplayTexts = Array.from({ length: slotCount }, (_, i) =>
        this.getRollDisplayText(frame, i, frameIndex)
      );
      return { ...frame, rollDisplayTexts };
    });
  }

  buildFrames(rolls: number[]): Frame[] {
    const frames: Frame[] = [];
    let rollIndex = 0;

    for (let frameIndex = 0; frameIndex < 10; frameIndex++) {
      if (rollIndex >= rolls.length) {
        frames.push(this.createEmptyFrame());
        continue;
      }
      if (frameIndex === 9) {
        frames.push(this.buildTenthFrame(rolls, rollIndex));
      } else {
        frames.push(this.buildNormalFrame(rolls, rollIndex));
        rollIndex += rolls[rollIndex] === 10 ? 1 : 2;
      }
    }

    return frames;
  }

  addCumulativeScores(frames: Frame[]): Frame[] {
    let cumulative = 0;
    return frames.map(frame => {
      if (frame.score === null) return frame;
      cumulative += frame.score;
      return { ...frame, cumulativeScore: cumulative };
    });
  }

  getCurrentPosition(rolls: number[]): CurrentPosition {
    let frameIndex = 0;
    let rollIndex = 0;

    while (frameIndex < 9 && rollIndex < rolls.length) {
      if (rolls[rollIndex] === 10) {
        frameIndex++;
        rollIndex++;
      } else if (rollIndex + 1 < rolls.length) {
        frameIndex++;
        rollIndex += 2;
      } else {
        return { frameIndex, rollInFrame: 1, frameStartRollIndex: rollIndex };
      }
    }

    if (frameIndex < 9) {
      return { frameIndex, rollInFrame: 0, frameStartRollIndex: rollIndex };
    }

    return {
      frameIndex: 9,
      rollInFrame: rolls.length - rollIndex,
      frameStartRollIndex: rollIndex,
    };
  }

  getMaxPinsForCurrentRoll(rolls: number[]): number {
    const { frameIndex, rollInFrame, frameStartRollIndex } = this.getCurrentPosition(rolls);

    if (frameIndex === 9) {
      return this.maxPinsForTenthFrameRoll(rolls.slice(frameStartRollIndex), rollInFrame);
    }

    return rollInFrame === 0 ? 10 : 10 - rolls[frameStartRollIndex];
  }

  isGameOver(rolls: number[]): boolean {
    const { frameIndex, frameStartRollIndex } = this.getCurrentPosition(rolls);
    if (frameIndex < 9) return false;

    const tenthRolls = rolls.slice(frameStartRollIndex);
    const [first, second] = tenthRolls;
    const bonusRollNeeded =
      first === 10 || (first !== undefined && second !== undefined && first + second === 10);

    return bonusRollNeeded ? tenthRolls.length >= 3 : tenthRolls.length >= 2;
  }

  getRollDisplayText(frame: Frame, rollIndex: number, frameIndex: number): string {
    const pins = frame.rolls[rollIndex];
    if (pins === undefined) return '';

    if (frameIndex < 9) {
      if (rollIndex === 0) return pins === 10 ? 'X' : pins === 0 ? '-' : String(pins);
      return frame.rolls[0] + pins === 10 ? '/' : pins === 0 ? '-' : String(pins);
    }

    return this.tenthFrameRollDisplay(frame.rolls, rollIndex);
  }

  private buildNormalFrame(rolls: number[], rollIndex: number): Frame {
    const isStrike = rolls[rollIndex] === 10;
    const frameRolls = isStrike ? [10] : rolls.slice(rollIndex, rollIndex + 2);
    const isSpare =
      !isStrike && frameRolls.length === 2 && frameRolls[0] + frameRolls[1] === 10;
    const isComplete = isStrike || frameRolls.length === 2;

    let score: number | null = null;
    if (isComplete) {
      if (isStrike) {
        const b1 = rolls[rollIndex + 1];
        const b2 = rolls[rollIndex + 2];
        score = b1 !== undefined && b2 !== undefined ? 10 + b1 + b2 : null;
      } else if (isSpare) {
        const bonus = rolls[rollIndex + 2];
        score = bonus !== undefined ? 10 + bonus : null;
      } else {
        score = frameRolls[0] + frameRolls[1];
      }
    }

    return { rolls: frameRolls, score, cumulativeScore: null, isStrike, isSpare, isComplete };
  }

  private buildTenthFrame(rolls: number[], rollIndex: number): Frame {
    const frameRolls = rolls.slice(rollIndex);
    const [first, second] = frameRolls;
    const isStrike = first === 10;
    const isSpare =
      !isStrike &&
      first !== undefined &&
      second !== undefined &&
      first + second === 10;
    const needsThirdRoll = isStrike || isSpare;
    const isComplete = needsThirdRoll ? frameRolls.length >= 3 : frameRolls.length >= 2;
    const score = isComplete ? frameRolls.reduce((sum, p) => sum + p, 0) : null;

    return { rolls: frameRolls, score, cumulativeScore: null, isStrike, isSpare, isComplete };
  }

  private createEmptyFrame(): Frame {
    return {
      rolls: [],
      score: null,
      cumulativeScore: null,
      isStrike: false,
      isSpare: false,
      isComplete: false,
    };
  }

  private maxPinsForTenthFrameRoll(tenthRolls: number[], rollInFrame: number): number {
    if (rollInFrame === 0) return 10;
    if (rollInFrame === 1) return tenthRolls[0] === 10 ? 10 : 10 - tenthRolls[0];
    const [first, second] = tenthRolls;
    if (first === 10 && second === 10) return 10;
    if (first === 10) return 10 - second;
    return 10;
  }

  private tenthFrameRollDisplay(tenthRolls: number[], rollIndex: number): string {
    const pins = tenthRolls[rollIndex];
    if (pins === undefined) return '';

    if (rollIndex === 0) return pins === 10 ? 'X' : pins === 0 ? '-' : String(pins);

    if (rollIndex === 1) {
      if (tenthRolls[0] === 10)
        return pins === 10 ? 'X' : pins === 0 ? '-' : String(pins);
      return tenthRolls[0] + pins === 10 ? '/' : pins === 0 ? '-' : String(pins);
    }

    if (tenthRolls[0] === 10 && tenthRolls[1] === 10)
      return pins === 10 ? 'X' : pins === 0 ? '-' : String(pins);
    if (tenthRolls[0] === 10)
      return tenthRolls[1] + pins === 10 ? '/' : pins === 0 ? '-' : String(pins);
    return pins === 0 ? '-' : String(pins);
  }
}
