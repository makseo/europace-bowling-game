import { Locator, Page } from '@playwright/test';

export class BowlingPage {
  readonly title: Locator;
  readonly frames: Locator;
  readonly pinsInput: Locator;
  readonly rollButton: Locator;
  readonly footer: Locator;
  readonly finalScore: Locator;
  readonly newGameButton: Locator;
  readonly validationError: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('game-title');
    this.frames = page.getByTestId('frame');
    this.pinsInput = page.getByTestId('pins-input');
    this.rollButton = page.getByTestId('roll-button');
    this.footer = page.getByTestId('game-footer');
    this.finalScore = page.getByTestId('final-score');
    this.newGameButton = page.getByTestId('new-game-button');
    this.validationError = page.getByTestId('validation-error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async submitRoll(pins: number): Promise<void> {
    await this.pinsInput.fill(String(pins));
    await this.rollButton.click();
  }

  async playGutterGame(): Promise<void> {
    for (let i = 0; i < 20; i++) {
      await this.submitRoll(0);
    }
  }

  async playPerfectGame(): Promise<void> {
    for (let i = 0; i < 12; i++) {
      await this.submitRoll(10);
    }
  }

  frame(index: number): Locator {
    return this.frames.nth(index);
  }
}
