# Contributing

The best contribution is a correct, sourced preset and a test that prevents a
future regression.

## Adding a preset

1. Add the config to `src/presets.js`.
2. Add a clear note about the trap (pin 1, voltage, keying, alternate revisions).
3. Add or update a test in `tests/core.test.js`.
4. Check it in all three themes and at A4 and A5 sizes.

Please include a link to the manufacturer datasheet or a board-specific pinout
in the pull request description. A preset without a source is a liability.

## Before opening a PR

```bash
npm test
```

Keep the app dependency-free. Do not add a build step, framework, remote font,
analytics script, or API call without a strong reason.

