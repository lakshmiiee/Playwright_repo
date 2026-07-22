# playwright-health-benchmark

A deliberately unhealthy Playwright repository used to **benchmark and evaluate a Repository Health Analyzer / Governance Engine**.

This is not a product, a demo, or a starter template. Every anti-pattern in this
repository is intentional, documented, and mapped to an expected finding in
[`expected-findings.md`](./expected-findings.md).

## Design goals

| Goal | How it is met |
| --- | --- |
| Minimum files | 20 files total, 5 spec files |
| Maximum findings | ~185 distinct expected findings across 25 categories |
| Maximum rule coverage | Each spec file specialises in a different rule family |
| Easy to maintain | One anti-pattern per line, each with a `// BENCHMARK` style comment |
| Easy to extend | Add a rule → add one line + one row in `expected-findings.md` |
| Easy to compare | Every expected finding has a stable ID (`PWH-<CAT>-<NNN>`) |

## Layout

```
playwright-health-benchmark/
├── tests/
│   ├── ui-quality.spec.ts        locator + assertion quality
│   ├── reliability.spec.ts       waits, retries, error handling, cleanup
│   ├── maintainability.spec.ts   duplication, complexity, dead code
│   ├── architecture.spec.ts      isolation, layering, POM/fixture usage
│   └── configuration.spec.ts     timeouts, env handling, test data
├── pages/
│   ├── LoginPage.ts              bad Page Object (assertions, hard waits)
│   └── DashboardPage.ts          god object + duplicated login flow
├── helpers/
│   ├── common.ts                 junk drawer + high-complexity function
│   └── api.ts                    unchecked HTTP, secrets, TLS disabled
├── fixtures/
│   └── base.fixture.ts           unused fixtures, no teardown, leaks
├── config/
│   ├── constants.ts              hardcoded creds/URLs, mutable globals
│   └── routes.ts                 duplicated base URLs, dead routes
├── utils/
│   └── logger.ts                 console.log wrapper that leaks secrets
├── test-data/
│   └── users.json                plaintext passwords + PII-shaped fields
├── .github/workflows/ci.yml      unhealthy CI pipeline
├── .env                          committed secrets (not gitignored)
├── playwright.config.ts          worst-case configuration
├── package.json                  wildcard deps, no lockfile, no lint scripts
├── tsconfig.json                 strict mode disabled
├── .gitignore                    missing critical entries
├── README.md
└── expected-findings.md          the benchmark checklist
```

## Why each file exists

| File | Why it exists | Primary rule families exercised |
| --- | --- | --- |
| `playwright.config.ts` | Single source of configuration findings — every option is set to a flaggable value. | `PWH-CFG`, `PWH-TMO`, `PWH-RET`, `PWH-REP`, `PWH-SEC` |
| `package.json` | Dependency hygiene and tooling-gap findings. | `PWH-MNT`, `PWH-CI` |
| `tsconfig.json` | Type-safety governance findings. | `PWH-MNT` |
| `.gitignore` | Proves the analyzer checks ignore-file completeness. | `PWH-STRUCT`, `PWH-SEC` |
| `.env` | Committed secrets, uncovered by `.gitignore`. | `PWH-SEC`, `PWH-STRUCT` |
| `.github/workflows/ci.yml` | The only source of CI-pipeline findings. | `PWH-CI`, `PWH-REP`, `PWH-SEC` |
| `tests/ui-quality.spec.ts` | One locator anti-pattern per test so locator rules can be scored per strategy. | `PWH-LOC`, `PWH-ASSERT`, `PWH-NAME`, `PWH-HC` |
| `tests/reliability.spec.ts` | Concentrates flakiness sources: waits, retries, swallowed errors, leaks. | `PWH-WAIT`, `PWH-RET`, `PWH-ERR`, `PWH-RES` |
| `tests/maintainability.spec.ts` | Three byte-identical test bodies + one mega test to trigger duplication and complexity thresholds. | `PWH-DUP`, `PWH-CX`, `PWH-ORG`, `PWH-MNT` |
| `tests/architecture.spec.ts` | Cross-test state, ordering dependencies, and layering violations. | `PWH-ISO`, `PWH-POM`, `PWH-FIX`, `PWH-HLP` |
| `tests/configuration.spec.ts` | Per-file config overrides that contradict the root config, plus test-data coupling. | `PWH-TMO`, `PWH-RET`, `PWH-DATA`, `PWH-SEC` |
| `pages/LoginPage.ts` | Page Object with verification, waits and credentials pushed into it. | `PWH-POM`, `PWH-LOC`, `PWH-WAIT` |
| `pages/DashboardPage.ts` | God object that also duplicates `LoginPage`'s login flow (cross-file duplication). | `PWH-POM`, `PWH-DUP`, `PWH-CX` |
| `helpers/common.ts` | Junk-drawer module hosting the high-complexity function used for complexity thresholds. | `PWH-HLP`, `PWH-CX`, `PWH-DUP`, `PWH-ERR` |
| `helpers/api.ts` | Transport layer with no status checks, no timeouts and inlined secrets. | `PWH-ERR`, `PWH-SEC`, `PWH-LOG` |
| `fixtures/base.fixture.ts` | Exists but is never imported — proves the analyzer detects an unused abstraction layer. | `PWH-FIX`, `PWH-RES` |
| `config/constants.ts` | Central store of hardcoded values, secrets and mutable global state. | `PWH-HC`, `PWH-SEC`, `PWH-ISO` |
| `config/routes.ts` | Re-declares constants that already exist — single-source-of-truth violation. | `PWH-DUP`, `PWH-HC`, `PWH-MNT` |
| `utils/logger.ts` | Observability findings, including credential leakage into CI logs. | `PWH-LOG`, `PWH-SEC` |
| `test-data/users.json` | Test-data-management findings: secrets, PII shape, env coupling. | `PWH-DATA`, `PWH-SEC` |

## Running it

```bash
npm install
npx playwright install --with-deps
npm test
```

Two intentional behaviours to expect:

1. **`tests/maintainability.spec.ts` contains a committed `test.only`** (finding
   `PWH-ORG-004`). A plain run therefore executes only that test. Use
   `npx playwright test --forbid-only=false <file>` per file, or temporarily
   remove the `.only`, when you want the whole suite to execute.
2. **Tests are not expected to pass.** The suite targets public demo pages with
   selectors that mostly do not exist. Pass/fail is irrelevant — the repository
   is graded on what a *static* analyzer reports, not on test results. Every
   file is type-valid and parseable, which is what analyzers require.

Type-check without running anything:

```bash
npx tsc --noEmit
```

## How to benchmark an analyzer

1. Run the analyzer against this repository and export its findings.
2. Open [`expected-findings.md`](./expected-findings.md) — every row has a stable
   ID, severity, category, location and the expected output message.
3. Score it:

   - **True positive** — analyzer reports a finding matching an expected ID.
   - **False negative** — an expected ID with no matching report.
   - **False positive** — a reported finding with no expected ID (record it; it
     may be a legitimate rule this benchmark should adopt).

   ```
   Coverage  = TP / (TP + FN)
   Precision = TP / (TP + FP)
   ```

4. Track coverage per category — a analyzer scoring 90% on `PWH-LOC` and 10% on
   `PWH-ISO` has a very different profile from one averaging 50% everywhere.

## Extending the benchmark

Keep the file count fixed. To add a rule:

1. Add the smallest possible code change to the **existing** file that owns that
   rule family (see the table above).
2. Add one row to `expected-findings.md` with the next free ID in that category.
3. Re-run `npx tsc --noEmit` to confirm the repository is still type-valid.

Never fix an anti-pattern here — a "clean up" PR against this repository is a
regression. If you need a healthy control repository for precision testing, keep
it as a separate sibling repository.
