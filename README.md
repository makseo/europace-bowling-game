# Europace Bowling Game — Angular

A single-page Angular 21 application for scoring a 10-pin bowling game.
Players enter pin counts roll by roll, and the app computes frame scores live,
including strike and spare bonuses.

## Requirements

| Dependency | Version |
|------------|---------|
| Node.js | ≥ 20 |
| npm | ≥ 10 |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm start          # http://localhost:4200

# Production build
npm run build
```

## Testing

The project uses **Vitest** for unit tests (via Angular's native `@angular/build:unit-test` builder)
and **Playwright** for end-to-end tests.

### Unit Tests (Vitest)

```bash
npm run test:unit           # Run all unit tests once
npm run test:unit:watch     # Watch mode — re-runs on file changes
npm run test:unit:coverage  # Generate code coverage report
```

### End-to-End Tests (Playwright)

The E2E tests require the dev server to be running, or Playwright starts it automatically.

```bash
npm run test:e2e            # Run E2E tests headlessly
npm run test:e2e:headed     # Run with visible browser window
npm run test:e2e:ui         # Open Playwright UI mode (interactive)
npm run test:e2e:debug      # Debug mode with step-by-step execution
npm run test:e2e:report     # Open the last HTML test report
```

| Test Group | Scenarios |
|------------|-----------|
| Initial page load | Title, 10 frames, input visibility, footer, disabled button |
| Roll entry | Normal roll, gutter ball, strike (X), spare (/), frame advancement, pin limit |
| Input validation | Empty input, value exceeding available pins |
| Scoring | Cumulative display, gutter game (0), perfect game (300) |
| Game over | Input hidden, final score shown, New Game button, footer hidden |
| New game | State reset, subsequent game playable |

### Run All Tests

```bash
npm test   # Runs unit tests then E2E tests sequentially
```

## Architecture

```
BowlingEngineService   – pure stateless service: frame builder, score calculator,
                         position tracker, display-text formatter. No Angular DI
                         dependencies — ideal for unit testing in isolation.

BowlingGameService     – signal-based state container: rolls[], computed frames,
                         isGameOver, maxPinsForCurrentRoll, totalScore.

GameBoardComponent     – smart container: injects BowlingGameService and coordinates
                         FrameComponent and RollInputComponent.

FrameComponent         – presentational; renders one frame (roll slots + score).
                         Uses signal inputs and computed properties.

RollInputComponent     – presentational; reactive form with a runtime-dynamic
                         pin-count validator driven by a signal input.
```

## Example Game (from specification)

| Frame | Rolls | Score | Logic | Cumulative |
|-------|-------|-------|-------|------------|
| 1 | 1, 4 | 5 | 1 + 4 | 5 |
| 2 | 4, 5 | 9 | 4 + 5 | 14 |
| 3 | 6, / | 15 | Spare: 10 + 5 bonus | 29 |
| 4 | 5, / | 20 | Spare: 10 + 10 bonus | 49 |
| 5 | X | 11 | Strike: 10 + 0 + 1 bonus | 60 |
| 6 | 0, 1 | 1 | 0 + 1 | 61 |
| 7 | 7, / | 16 | Spare: 10 + 6 bonus | 77 |
| 8 | 6, / | 20 | Spare: 10 + 10 bonus | 97 |
| 9 | X | 20 | Strike: 10 + 2 + 8 bonus | 117 |
| 10 | 2, 8, 6 | 16 | Spare: 10 + 6 bonus roll | **133** |
