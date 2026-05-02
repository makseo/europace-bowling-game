import { expect, test } from '@playwright/test';
import { BowlingPage } from './pages/bowling.page';

test.describe('Bowling Game', () => {
  let bowling: BowlingPage;

  test.beforeEach(async ({ page }) => {
    bowling = new BowlingPage(page);
    await bowling.goto();
  });

  test.describe('initial page load', () => {
    test('should display the game title', async () => {
      await expect(bowling.title).toContainText('Bowling');
    });

    test('should display all 10 frames', async () => {
      await expect(bowling.frames).toHaveCount(10);
    });

    test('should show the pin input and roll button', async () => {
      await expect(bowling.pinsInput).toBeVisible();
      await expect(bowling.rollButton).toBeVisible();
    });

    test('should show the current position in the footer', async () => {
      await expect(bowling.footer).toContainText('Frame 1');
      await expect(bowling.footer).toContainText('Roll 1');
    });

    test('should have the roll button disabled when no value is entered', async () => {
      await expect(bowling.rollButton).toBeDisabled();
    });
  });

  test.describe('roll entry', () => {
    test('should update the frame display after a normal roll', async () => {
      await bowling.submitRoll(5);
      await expect(bowling.frame(0).getByTestId('frame-roll').first()).toContainText('5');
    });

    test('should display a dash for a gutter ball', async () => {
      await bowling.submitRoll(0);
      await expect(bowling.frame(0).getByTestId('frame-roll').first()).toContainText('-');
    });

    test('should display X for a strike', async () => {
      await bowling.submitRoll(10);
      await expect(bowling.frame(0).getByTestId('frame-roll-strike')).toContainText('X');
    });

    test('should display / for a spare', async () => {
      await bowling.submitRoll(7);
      await bowling.submitRoll(3);
      await expect(bowling.frame(0).getByTestId('frame-roll-spare')).toContainText('/');
    });

    test('should advance to the next frame after two normal rolls', async () => {
      await bowling.submitRoll(3);
      await bowling.submitRoll(4);
      await expect(bowling.footer).toContainText('Frame 2');
    });

    test('should advance to the next frame immediately after a strike', async () => {
      await bowling.submitRoll(10);
      await expect(bowling.footer).toContainText('Frame 2');
    });

    test('should limit the max attribute on input for the second roll', async () => {
      await bowling.submitRoll(7);
      await expect(bowling.pinsInput).toHaveAttribute('max', '3');
    });
  });

  test.describe('input validation', () => {
    test('should keep the roll button disabled for an empty input', async () => {
      await bowling.pinsInput.clear();
      await expect(bowling.rollButton).toBeDisabled();
    });

    test('should show a validation error when value exceeds available pins', async () => {
      await bowling.pinsInput.fill('15');
      await bowling.pinsInput.press('Tab');
      await expect(bowling.validationError).toBeVisible();
    });
  });

  test.describe('scoring', () => {
    test('should display the cumulative score in a completed frame', async () => {
      await bowling.submitRoll(4);
      await bowling.submitRoll(3);
      await expect(bowling.frame(0).getByTestId('frame-score')).toContainText('7');
    });

    test('should compute 0 for a complete gutter game', async () => {
      await bowling.playGutterGame();
      await expect(bowling.finalScore).toContainText('0');
    });

    test('should compute 300 for a perfect game', async () => {
      await bowling.playPerfectGame();
      await expect(bowling.finalScore).toContainText('300');
    });
  });

  test.describe('game over', () => {
    test.beforeEach(async () => {
      await bowling.playGutterGame();
    });

    test('should hide the roll input', async () => {
      await expect(bowling.pinsInput).not.toBeVisible();
    });

    test('should display the final score panel', async () => {
      await expect(bowling.finalScore).toBeVisible();
    });

    test('should show the New Game button', async () => {
      await expect(bowling.newGameButton).toBeVisible();
      await expect(bowling.newGameButton).toContainText('New Game');
    });

    test('should hide the position footer', async () => {
      await expect(bowling.footer).not.toBeVisible();
    });
  });

  test.describe('new game', () => {
    test('should reset all state after clicking New Game', async () => {
      await bowling.playGutterGame();
      await bowling.newGameButton.click();

      await expect(bowling.pinsInput).toBeVisible();
      await expect(bowling.footer).toContainText('Frame 1');
      await expect(bowling.footer).toContainText('Roll 1');
    });

    test('should allow a full new game to be played after reset', async () => {
      await bowling.playGutterGame();
      await bowling.newGameButton.click();
      await bowling.submitRoll(10);

      await expect(bowling.frame(0).getByTestId('frame-roll-strike')).toContainText('X');
    });
  });
});
