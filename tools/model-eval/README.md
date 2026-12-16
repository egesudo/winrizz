# Model-tier test (Phase 2, decision P2-2)

Runs the 20 WinRizz test conversations on Claude Opus 5.5 and Claude Haiku 5.5 with the same prompt, then builds a blind review so the model can be chosen on quality, cost and speed.

This tool uses synthetic test data only and is not part of the app.

## Run

Requires `ANTHROPIC_API_KEY` in the environment.

```bash
cd tools/model-eval
npm install
npm run eval        # 20 cases × 2 models × 2 runs = 80 calls, about $1 in total
npm run report
```

Options for `npm run eval -- ...`:
- `--models=opus,haiku`
- `--runs=2`
- `--cases=1,2,3`
- `--effort=low`
- `--dry-run` shows the prompt without calling the API.

## Outputs (`results/`)
- `blind-review.md`: outputs labelled X / Y, shuffled per case. The reviewer marks X, Y or Equal for each case.
- `blind-key.json`: which label is which model. Don't open it before scoring.
- `metrics.md`: valid-output rate, refusals, latency, cost per analysis, monthly cost projections, consistency and safety checks.
- `raw.json`: every call, in full.

Refusal fallbacks are deliberately off in this test so that refusals show up in the measurements. In production they'll be turned on.
