export interface Frame {
  rolls: number[];
  score: number | null;
  cumulativeScore: number | null;
  isStrike: boolean;
  isSpare: boolean;
  isComplete: boolean;
}

export interface DisplayFrame extends Frame {
  rollDisplayTexts: string[];
}

export interface CurrentPosition {
  frameIndex: number;
  rollInFrame: number;
  frameStartRollIndex: number;
}
