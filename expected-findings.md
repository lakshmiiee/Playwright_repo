# Expected Findings — Benchmark Checklist

Every row is a finding a Repository Health Analyzer / Governance Engine **should**
report against this repository. IDs are stable: never renumber, only append.

**Severity legend**

| Severity | Meaning |
| --- | --- |
| `CRITICAL` | Secret exposure or a defect that makes the suite untrustworthy as a quality gate |
| `HIGH` | Directly causes flakiness, false passes, or blocks CI adoption |
| `MEDIUM` | Significant maintainability or architecture erosion |
| `LOW` | Hygiene, readability, convention |

**Category index**

| Prefix | Category | Findings |
| --- | --- | --- |
| `PWH-STRUCT` | Project structure | 8 |
| `PWH-CFG` | Playwright configuration | 15 |
| `PWH-TMO` | Timeout configuration | 10 |
| `PWH-RET` | Retry strategy | 5 |
| `PWH-LOC` | Locator quality | 14 |
| `PWH-WAIT` | Wait strategy | 8 |
| `PWH-ASSERT` | Assertion quality | 11 |
| `PWH-ORG` | Test organization | 9 |
| `PWH-ISO` | Test isolation | 7 |
| `PWH-FIX` | Fixture usage | 6 |
| `PWH-POM` | Page Object usage | 10 |
| `PWH-HLP` | Helper usage | 5 |
| `PWH-DUP` | Duplicate code | 5 |
| `PWH-CX` | Function complexity | 5 |
| `PWH-NAME` | Naming conventions | 5 |
| `PWH-HC` | Hardcoded values | 6 |
| `PWH-DATA` | Test data management | 9 |
| `PWH-ERR` | Error handling | 8 |
| `PWH-RES` | Resource cleanup | 6 |
| `PWH-LOG` | Logging | 6 |
| `PWH-REP` | Reporting | 5 |
| `PWH-CI` | CI configuration | 10 |
| `PWH-SEC` | Security | 8 |
| `PWH-MNT` | Maintainability | 14 |
| `PWH-DOC` | Readability & documentation | 5 |
| | **Total** | **200** |

**Density.** 200 findings from 15 test cases across 5 spec files (13.3 findings
per test). The test count is at its floor: 9 of the 15 exist only because the
rule they carry is per-test by definition (absent assertions, empty body,
`.only`, `.skip`, conditional skip, 2 duplication clones, 2 ordering-dependency
cases). The other 6 are dense carriers — `ui-quality.spec.ts:test1` alone
triggers 22 findings.

---

## 1. Project structure — `PWH-STRUCT`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-STRUCT-001 | `missing-lockfile` | HIGH | repo root | No `package-lock.json`; installs are non-reproducible across machines and CI. | `No lockfile found. Commit package-lock.json to pin the dependency graph.` |
| PWH-STRUCT-002 | `gitignore-missing-node-modules` | HIGH | `.gitignore` | `node_modules/` is not ignored; the dependency tree can be committed. | `.gitignore does not exclude node_modules/.` |
| PWH-STRUCT-003 | `gitignore-missing-test-artifacts` | MEDIUM | `.gitignore` | `test-results/`, `playwright-report/`, `blob-report/` not ignored. | `.gitignore does not exclude Playwright output directories (test-results/, playwright-report/).` |
| PWH-STRUCT-004 | `gitignore-missing-env` | CRITICAL | `.gitignore` | `.env` is not ignored and is committed, so secrets enter version control. | `.gitignore does not exclude .env; secret files are tracked.` |
| PWH-STRUCT-005 | `no-linter-configuration` | MEDIUM | repo root | No ESLint / Prettier / `eslint-plugin-playwright` config; nothing enforces style or Playwright best practices locally. | `No linter configuration found. Add ESLint with eslint-plugin-playwright.` |
| PWH-STRUCT-006 | `missing-project-metadata-files` | LOW | repo root | No `LICENSE`, `CONTRIBUTING.md`, `CODEOWNERS`, or `.editorconfig`. | `Project metadata files missing: LICENSE, CODEOWNERS, .editorconfig.` |
| PWH-STRUCT-007 | `no-module-path-aliases` | LOW | `tsconfig.json`, all specs | No `paths` mapping; every module uses fragile `../` relative imports. | `No path aliases configured; 14 relative imports traverse parent directories.` |
| PWH-STRUCT-008 | `redundant-utility-layers` | LOW | `helpers/`, `utils/` | Two directories serve the same purpose with no documented boundary. | `Ambiguous layering: both helpers/ and utils/ host generic utilities.` |

## 2. Playwright configuration — `PWH-CFG`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-CFG-001 | `headless-disabled` | HIGH | `playwright.config.ts:use.headless` | `headless: false` breaks headless CI runners and slows every run. | `use.headless is false; tests will attempt to open a browser UI in CI.` |
| PWH-CFG-002 | `no-projects-defined` | HIGH | `playwright.config.ts` | No `projects[]`; only implicit Chromium runs — zero cross-browser coverage. | `No projects configured. Define chromium/firefox/webkit projects for browser coverage.` |
| PWH-CFG-003 | `trace-disabled` | HIGH | `playwright.config.ts:use.trace` | `trace: 'off'` leaves failures undiagnosable. | `use.trace is 'off'. Use 'on-first-retry' to capture failure traces.` |
| PWH-CFG-004 | `screenshot-disabled` | MEDIUM | `playwright.config.ts:use.screenshot` | No screenshot on failure. | `use.screenshot is 'off'. Use 'only-on-failure'.` |
| PWH-CFG-005 | `video-disabled` | LOW | `playwright.config.ts:use.video` | No video capture for failures. | `use.video is 'off'. Consider 'retain-on-failure'.` |
| PWH-CFG-006 | `slowmo-in-config` | HIGH | `playwright.config.ts:launchOptions.slowMo` | `slowMo: 250` is a debugging aid committed to the shared config; it inflates every run. | `launchOptions.slowMo=250 detected; remove debug-only slow motion.` |
| PWH-CFG-007 | `insecure-browser-args` | HIGH | `playwright.config.ts:launchOptions.args` | `--no-sandbox` and `--disable-web-security` disable browser security boundaries. | `Insecure launch args: --no-sandbox, --disable-web-security.` |
| PWH-CFG-008 | `tls-validation-disabled-config` | HIGH | `playwright.config.ts:use.ignoreHTTPSErrors` | Certificate errors are ignored suite-wide, masking real TLS regressions. | `use.ignoreHTTPSErrors is true; certificate failures will not be detected.` |
| PWH-CFG-009 | `hardcoded-base-url` | MEDIUM | `playwright.config.ts:use.baseURL` | `baseURL` is a literal with no `process.env` override; the suite cannot target another environment. | `baseURL is hardcoded. Read from process.env with a documented default.` |
| PWH-CFG-010 | `no-global-timeout` | MEDIUM | `playwright.config.ts` | No `globalTimeout`; a hung suite can run until the CI job limit. | `globalTimeout is not set; a stuck run has no upper bound.` |
| PWH-CFG-011 | `no-global-setup-teardown` | LOW | `playwright.config.ts` | No `globalSetup`/`globalTeardown`; auth and seed data are re-created per test instead. | `No globalSetup/globalTeardown defined.` |
| PWH-CFG-012 | `no-output-or-match-configuration` | LOW | `playwright.config.ts` | No `outputDir`, `testMatch`, `testIgnore`, or `snapshotDir`. | `Output and test-matching options are unset; defaults apply implicitly.` |
| PWH-CFG-013 | `parallelism-disabled` | HIGH | `playwright.config.ts:fullyParallel,workers` | `fullyParallel: false` + `workers: 1` serialises the suite and hides isolation defects. | `Parallel execution disabled (fullyParallel=false, workers=1).` |
| PWH-CFG-014 | `config-not-ci-aware` | MEDIUM | `playwright.config.ts` | No `process.env.CI` branching for retries, workers, reporter or `forbidOnly`. | `Configuration does not differentiate CI from local runs.` |
| PWH-CFG-015 | `no-storage-state-reuse` | MEDIUM | `playwright.config.ts` | No `storageState` and no setup project; every test re-authenticates through the UI. | `No storageState configured; authentication is repeated per test.` |

## 3. Timeout configuration — `PWH-TMO`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-TMO-001 | `excessive-test-timeout` | HIGH | `playwright.config.ts:timeout` | `300000` ms is 10× the default; hangs surface as 5-minute stalls. | `Test timeout 300000ms greatly exceeds the recommended maximum (60000ms).` |
| PWH-TMO-002 | `excessive-expect-timeout` | MEDIUM | `playwright.config.ts:expect.timeout` | `30000` ms turns every failing assertion into a 30s wait. | `expect.timeout 30000ms exceeds recommended 5000-10000ms.` |
| PWH-TMO-003 | `action-timeout-disabled` | HIGH | `playwright.config.ts:use.actionTimeout` | `0` means no limit; a stuck action blocks until the test timeout. | `use.actionTimeout=0 disables per-action limits.` |
| PWH-TMO-004 | `navigation-timeout-disabled` | HIGH | `playwright.config.ts:use.navigationTimeout` | `0` means a hanging navigation never fails fast. | `use.navigationTimeout=0 disables navigation limits.` |
| PWH-TMO-005 | `test-timeout-disabled-in-code` | CRITICAL | `tests/configuration.spec.ts` `beforeEach` | `test.setTimeout(0)` removes the timeout for every test in the file. | `test.setTimeout(0) disables the test timeout entirely.` |
| PWH-TMO-006 | `imperative-default-timeout-override` | MEDIUM | `tests/configuration.spec.ts` `beforeEach` | `page.setDefaultTimeout(120000)` / `setDefaultNavigationTimeout(180000)` override config at runtime. | `Runtime timeout overrides bypass playwright.config.ts.` |
| PWH-TMO-007 | `excessive-inline-timeout` | MEDIUM | `tests/reliability.spec.ts` (`waitForSelector`) | A per-call `timeout: 120000` is 4× the file's other waits. | `Inline timeout 120000ms on waitForSelector.` |
| PWH-TMO-008 | `inconsistent-timeout-values` | LOW | `tests/reliability.spec.ts` | The same spec uses 1000, 5000, 30000 and 120000 ms with no rationale. | `4 distinct inline timeout values in one file; no shared timeout policy.` |
| PWH-TMO-009 | `describe-level-timeout-override` | MEDIUM | `tests/configuration.spec.ts:describe.configure` | `timeout: 600000` contradicts the root config. | `describe.configure timeout=600000ms overrides the project timeout.` |
| PWH-TMO-010 | `unbounded-assertion-timeout` | HIGH | `tests/ui-quality.spec.ts:test1` | `toBeVisible({ timeout: 0 })` waits forever; a genuine failure stalls until the test timeout. | `Assertion timeout of 0 disables the wait limit.` |

## 4. Retry strategy — `PWH-RET`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-RET-001 | `no-retries-configured` | MEDIUM | `playwright.config.ts:retries` | `retries: 0` on CI makes infrastructure blips indistinguishable from product defects. | `retries=0; configure retries for CI (e.g. retries: process.env.CI ? 2 : 0).` |
| PWH-RET-002 | `excessive-retries` | HIGH | `tests/configuration.spec.ts:describe.configure` | `retries: 5` masks a genuinely broken test as "eventually green". | `describe-level retries=5 exceeds the recommended maximum of 2.` |
| PWH-RET-003 | `custom-retry-helper` | HIGH | `helpers/common.ts:retry`, `tests/reliability.spec.ts` | Hand-rolled retry loop swallows the failure and returns `null`, which the test treats as a pass. | `Custom retry wrapper detected; use Playwright retries and web-first assertions.` |
| PWH-RET-004 | `manual-polling-loop` | MEDIUM | `helpers/api.ts:waitForApiReady` | 30-iteration poll with fixed 1s sleep, no backoff, and a boolean result that callers ignore. | `Manual polling loop (30 iterations) with no backoff or failure propagation.` |
| PWH-RET-005 | `test-slow-as-flake-workaround` | MEDIUM | `tests/configuration.spec.ts` | `test.slow()` triples the budget instead of fixing a 20s hard wait in the same test. | `test.slow() used alongside a hard wait; address the wait strategy instead.` |

## 5. Locator quality — `PWH-LOC`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-LOC-001 | `xpath-locator` | HIGH | `tests/ui-quality.spec.ts`, `pages/LoginPage.ts`, `pages/DashboardPage.ts` | XPath couples tests to DOM structure and breaks on any markup change. | `XPath locator '//div[@class="input-container"]/input'. Use getByRole/getByTestId.` |
| PWH-LOC-002 | `long-css-descendant-chain` | HIGH | `tests/ui-quality.spec.ts`, `pages/LoginPage.ts` | `body > div > section > div > header > div > input` encodes the entire DOM path. | `CSS selector has 6 descendant levels; brittle to markup changes.` |
| PWH-LOC-003 | `positional-css-selector` | HIGH | `tests/ui-quality.spec.ts` | `li:nth-child(1)` depends on render order. | `Positional selector ':nth-child(1)' depends on element ordering.` |
| PWH-LOC-004 | `index-based-locator` | MEDIUM | `pages/DashboardPage.ts:clickFirstWidget`, `tests/maintainability.spec.ts` | `.nth(0)` / `.nth(idx)` breaks when the list order changes. | `Index-based locator .nth(0); prefer a semantic filter.` |
| PWH-LOC-005 | `auto-generated-id-locator` | HIGH | `tests/ui-quality.spec.ts` | `#\:r0\:` is a framework-generated id that changes on every build. | `Locator targets an auto-generated id '#:r0:'.` |
| PWH-LOC-006 | `dynamic-value-in-locator` | HIGH | `tests/ui-quality.spec.ts` | Locator interpolates `new Date().toDateString()`; the test changes meaning daily. | `Locator built from a runtime-variable value (Date).` |
| PWH-LOC-007 | `coordinate-based-interaction` | HIGH | `tests/ui-quality.spec.ts`, `pages/DashboardPage.ts:clickChartCenter` | `page.mouse.click(320, 240)` has no semantic anchor and breaks on any layout shift. | `Coordinate-based click detected; no element reference.` |
| PWH-LOC-008 | `style-coupled-locator` | MEDIUM | `tests/ui-quality.spec.ts` | `div[style*="display: block"]` couples the test to CSS. | `Locator matches on inline style attributes.` |
| PWH-LOC-009 | `no-test-id-strategy` | HIGH | repository-wide | Not one `getByTestId` / `data-testid` in the entire suite; no stable contract with the app. | `0 test-id based locators across 5 spec files and 2 page objects.` |
| PWH-LOC-010 | `deprecated-element-handle-api` | MEDIUM | `tests/ui-quality.spec.ts` | `page.$$` returns handles with no auto-waiting or retry semantics. | `Deprecated page.$$ / ElementHandle API; use Locator.` |
| PWH-LOC-011 | `force-click` | HIGH | `tests/ui-quality.spec.ts`, `pages/LoginPage.ts` | `{ force: true }` bypasses actionability checks and hides genuine UI defects. | `force:true bypasses actionability checks (8 occurrences).` |
| PWH-LOC-012 | `duplicated-selector-literal` | MEDIUM | `pages/LoginPage.ts`, `pages/DashboardPage.ts`, `fixtures/base.fixture.ts` | `//form//input[@id="username"]` appears in 5 places; a UI change requires 5 edits. | `Selector literal duplicated across 3 files (5 occurrences).` |
| PWH-LOC-013 | `raw-selectors-alongside-page-object` | HIGH | `tests/ui-quality.spec.ts`, `tests/architecture.spec.ts` | A test instantiates `LoginPage` then drives `page.fill('#username')` directly, defeating the abstraction. | `Raw page interaction in a test that also uses a Page Object.` |
| PWH-LOC-014 | `dom-manipulation-bypasses-ui` | HIGH | `tests/ui-quality.spec.ts:test1` | `page.evaluate` writes an input value directly, so the real user path (typing, validation, events) is never exercised. | `page.evaluate() mutates the DOM directly; the user interaction path is untested.` |

## 6. Wait strategy — `PWH-WAIT`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-WAIT-001 | `hard-wait-in-test` | CRITICAL | `tests/*.spec.ts` (15 occurrences) | `page.waitForTimeout()` is either too short (flaky) or too long (slow), never correct. | `page.waitForTimeout() detected; replace with a web-first assertion.` (15 occurrences in tests/) |
| PWH-WAIT-002 | `sleep-helper` | HIGH | `helpers/common.ts:sleep`, callers in 3 files | A `setTimeout` promise wrapper is a hard wait laundered through a helper. | `sleep() helper wraps a fixed delay; not resilient to timing variance.` |
| PWH-WAIT-003 | `duplicate-sleep-helper` | MEDIUM | `helpers/common.ts:wait` | A second sleep implementation with seconds instead of ms invites unit confusion. | `Duplicate delay helper: sleep(ms) and wait(seconds).` |
| PWH-WAIT-004 | `networkidle-wait` | HIGH | `tests/reliability.spec.ts`, `pages/DashboardPage.ts:open` | `waitForLoadState('networkidle')` is discouraged and never settles on polling/websocket apps. | `waitForLoadState('networkidle') is discouraged; assert on UI state instead.` |
| PWH-WAIT-005 | `wait-for-selector-instead-of-assertion` | MEDIUM | `tests/reliability.spec.ts`, `pages/LoginPage.ts:isErrorShown` | `waitForSelector` proves presence without asserting anything the report can show. | `waitForSelector used for verification; use expect(locator).toBeVisible().` |
| PWH-WAIT-006 | `hard-wait-in-page-object` | HIGH | `pages/LoginPage.ts` (4×), `pages/DashboardPage.ts` (4×) | Hard waits inside the Page Object apply the penalty to every consumer. | `Fixed delay inside a Page Object method affects all callers.` |
| PWH-WAIT-007 | `hard-wait-in-fixture` | HIGH | `fixtures/base.fixture.ts:authedPage` | A 3s wait in a fixture is paid once per test, multiplying total runtime. | `Fixed delay in fixture setup; cost is incurred per test.` |
| PWH-WAIT-008 | `deprecated-wait-for-navigation` | MEDIUM | `tests/ui-quality.spec.ts` | `page.waitForNavigation()` is deprecated and races the navigation it intends to await. | `page.waitForNavigation() is deprecated; await the action or assert on the URL.` |

## 7. Assertion quality — `PWH-ASSERT`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-ASSERT-001 | `test-without-assertion` | CRITICAL | `tests/ui-quality.spec.ts` (the long-named admin test) | A test with no `expect` can only fail on a thrown error; it verifies nothing. | `Test contains no assertions.` |
| PWH-ASSERT-002 | `empty-test-body` | CRITICAL | `tests/ui-quality.spec.ts:'placeholder for reporting coverage'` | An empty test always passes and inflates the green count. | `Test body is empty; it always passes.` |
| PWH-ASSERT-003 | `tautological-assertion` | CRITICAL | `tests/ui-quality.spec.ts:test1` | `expect(true).toBe(true)` cannot fail. | `Assertion is always true and provides no coverage.` |
| PWH-ASSERT-004 | `weak-assertion` | HIGH | `tests/ui-quality.spec.ts`, `tests/maintainability.spec.ts`, `pages/DashboardPage.ts` | `toBeTruthy()` / `toBeDefined()` / `toBeGreaterThan(0)` accept almost any state. | `Weak assertion toBeTruthy(); assert the expected value explicitly.` |
| PWH-ASSERT-005 | `assertion-inside-try-catch` | CRITICAL | `tests/reliability.spec.ts` (hard-waits test) | A caught assertion failure means the test can never fail. | `expect() inside try/catch with an empty handler; failure is discarded.` |
| PWH-ASSERT-006 | `assertion-on-implementation-detail` | MEDIUM | `tests/ui-quality.spec.ts:test1` | Asserting a CSS class tests markup, not user-visible behaviour. | `Assertion targets a CSS class attribute rather than behaviour.` |
| PWH-ASSERT-007 | `non-web-first-assertion` | HIGH | `tests/ui-quality.spec.ts`, `tests/reliability.spec.ts` | `expect(await locator.textContent())` snapshots a value and loses auto-retry. | `Assertion on an awaited value; use expect(locator).toHaveText() for auto-retry.` |
| PWH-ASSERT-008 | `assertion-in-page-object` | HIGH | `pages/LoginPage.ts` (3×), `pages/DashboardPage.ts:verifyLoaded` | Verification inside the Page Object hides intent from the test and reports failures at the wrong layer. | `expect() inside a Page Object; keep assertions in tests.` |
| PWH-ASSERT-009 | `result-never-asserted` | HIGH | `tests/reliability.spec.ts` (hard-waits test), `tests/architecture.spec.ts` | Values are computed and logged but never checked. | `Return value of waitForApiReady() is logged but never asserted.` |
| PWH-ASSERT-010 | `multiple-unrelated-assertions` | MEDIUM | `tests/ui-quality.spec.ts:test1` | Six unrelated facts in one test; failure does not identify what broke. | `Test asserts 6 unrelated behaviours; split into focused tests.` |
| PWH-ASSERT-011 | `soft-assertion-continues-on-failure` | MEDIUM | `tests/ui-quality.spec.ts:test1` | `expect.soft` lets the test keep running against state already known to be wrong, producing misleading cascade failures. | `expect.soft() used; subsequent steps execute against a known-bad state.` |

## 8. Test organization — `PWH-ORG`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-ORG-001 | `non-descriptive-test-name` | MEDIUM | `tests/ui-quality.spec.ts:test1` | The report cannot communicate what regressed. | `Test name 'test1' does not describe expected behaviour.` |
| PWH-ORG-002 | `excessively-long-test-name` | LOW | `tests/ui-quality.spec.ts` | An 80-character title signals a test with multiple responsibilities. | `Test name exceeds 80 characters; likely covers multiple behaviours.` |
| PWH-ORG-003 | `skipped-test-without-reason` | HIGH | `tests/maintainability.spec.ts:'legacy checkout flow'` | Permanently skipped coverage with no ticket reference rots silently. | `test.skip() with no annotation or issue reference.` |
| PWH-ORG-004 | `focused-test-committed` | CRITICAL | `tests/maintainability.spec.ts:'end to end mega scenario…'` | A committed `test.only` silently disables the entire suite. | `test.only committed; all other tests are skipped at runtime.` |
| PWH-ORG-005 | `runtime-conditional-skip` | MEDIUM | `tests/configuration.spec.ts` | `test.skip(process.platform === 'linux')` silently removes coverage on CI. | `Conditional skip with no recorded reason; coverage varies by platform.` |
| PWH-ORG-006 | `oversized-test` | HIGH | `tests/maintainability.spec.ts:'end to end mega scenario…'` | ~50 statements covering creation, iteration, business logic, filtering. No `test.step`. | `Test body has 45 statements and no test.step() grouping.` |
| PWH-ORG-007 | `no-test-tagging` | LOW | all spec files | No `@smoke` / `@regression` tags or annotations; the suite cannot be sliced in CI. | `No test tags or annotations found; selective execution is impossible.` |
| PWH-ORG-008 | `non-descriptive-describe-block` | LOW | `tests/ui-quality.spec.ts:describe('ui')` | A one-word suite name gives the report no context. | `describe('ui') does not identify the feature under test.` |
| PWH-ORG-009 | `debug-artifact-committed` | CRITICAL | `tests/ui-quality.spec.ts` | `page.pause()` is a debugger breakpoint; committed, it hangs or no-ops depending on the run mode. | `page.pause() committed to source; remove debug-only calls.` |

## 9. Test isolation — `PWH-ISO`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-ISO-001 | `module-level-mutable-state` | CRITICAL | `tests/architecture.spec.ts` (`sharedTodoName`, `createdCount`, `cachedToken`) | State written by one test is read by another; results depend on execution order. | `Module-scoped mutable variables shared between tests.` |
| PWH-ISO-002 | `test-order-dependency` | CRITICAL | `tests/architecture.spec.ts:'step 2 - depends on step 1'` | The test cannot pass in isolation, under sharding, or on retry. | `Test depends on state produced by a previous test.` |
| PWH-ISO-003 | `serial-mode` | HIGH | `tests/architecture.spec.ts:describe.configure({mode:'serial'})` | Serial mode institutionalises the ordering dependency and aborts the rest of the file on first failure. | `describe.configure mode='serial' enforces inter-test dependencies.` |
| PWH-ISO-004 | `exported-mutable-global` | HIGH | `config/constants.ts:CURRENT_SESSION_TOKEN` | A module-level `let` mutated via `setSessionToken` leaks across specs in a worker. | `Exported mutable binding CURRENT_SESSION_TOKEN mutated at runtime.` |
| PWH-ISO-005 | `shared-test-data-mutation` | HIGH | `tests/configuration.spec.ts` | The imported JSON object is mutated in place (`admin.lastUsed = Date.now()`), so later tests see modified data. | `Imported test-data object mutated in place; the fixture is shared by reference.` |
| PWH-ISO-006 | `shared-authentication-in-before-all` | MEDIUM | `tests/architecture.spec.ts:beforeAll` | A single token acquired in `beforeAll` is reused by all tests and mutates global state. | `beforeAll performs authentication shared by all tests in the file.` |
| PWH-ISO-007 | `no-test-data-cleanup` | HIGH | all spec files | Tests create todos and users and never remove them; repeat runs accumulate state. | `No afterEach/afterAll cleanup; test-created data is never removed.` |

## 10. Fixture usage — `PWH-FIX`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-FIX-001 | `unused-fixture-module` | HIGH | `fixtures/base.fixture.ts` | Not one spec imports it; all five import `test` from `@playwright/test`. The abstraction is dead weight. | `fixtures/base.fixture.ts exports a custom test object that no spec imports.` |
| PWH-FIX-002 | `fixture-without-teardown` | HIGH | `fixtures/base.fixture.ts` (all four fixtures) | No code after `await use(...)`; nothing is reset or released. | `Fixture has no teardown logic after use().` |
| PWH-FIX-003 | `fixture-resource-leak` | CRITICAL | `fixtures/base.fixture.ts:adminContext` | A browser + context are launched per test and never closed. | `Browser and BrowserContext created in a fixture are never closed.` |
| PWH-FIX-004 | `ui-authentication-per-test` | HIGH | `fixtures/base.fixture.ts:authedPage` | Logging in through the UI for every test is the slowest and most fragile auth strategy. | `Fixture authenticates via UI per test; use storageState from a setup project.` |
| PWH-FIX-005 | `untyped-fixtures` | MEDIUM | `fixtures/base.fixture.ts:Fixtures` | Every fixture is typed `any`; consumers get no completion or type checking. | `Fixture type declares 4 members as 'any'.` |
| PWH-FIX-006 | `manual-browser-launch-bypassing-fixtures` | HIGH | `tests/reliability.spec.ts`, `tests/configuration.spec.ts` | `chromium.launch()` inside tests bypasses fixture lifecycle, tracing and config. | `chromium.launch() called inside a test; use the built-in browser/page fixtures.` |

## 11. Page Object usage — `PWH-POM`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-POM-001 | `assertions-in-page-object` | HIGH | `pages/LoginPage.ts:login/loginAsAdmin`, `pages/DashboardPage.ts:verifyLoaded` | Verification belongs to the test; embedding it makes the object unusable for negative cases. | `Page Object contains 4 expect() calls.` |
| PWH-POM-002 | `no-locator-fields` | MEDIUM | `pages/LoginPage.ts` | Selector strings are inlined into each method instead of being declared once as `Locator` fields. | `Page Object declares no Locator members; selectors are inlined per method.` |
| PWH-POM-003 | `api-call-in-page-object` | HIGH | `pages/DashboardPage.ts:fetchWidgetsViaApi` | A UI abstraction performing HTTP transport violates layering. | `Page Object issues a direct fetch() call.` |
| PWH-POM-004 | `test-data-generation-in-page-object` | MEDIUM | `pages/DashboardPage.ts:generateWidgetName` | Data generation is a separate responsibility from page interaction. | `Page Object generates test data.` |
| PWH-POM-005 | `god-page-object` | MEDIUM | `pages/DashboardPage.ts` | 11 methods spanning login, navigation, assertion, API, data generation and export. | `Page Object has 11 methods across 5 unrelated responsibilities.` |
| PWH-POM-006 | `duplicated-flow-across-page-objects` | HIGH | `pages/DashboardPage.ts:loginAsAdmin` vs `pages/LoginPage.ts:loginAsAdmin` | An identical 6-line login flow lives in both objects and drifts independently. | `Login flow duplicated between LoginPage and DashboardPage (6 identical lines).` |
| PWH-POM-007 | `credentials-in-page-object` | CRITICAL | `pages/LoginPage.ts:loginAsAdmin`, `pages/DashboardPage.ts:loginAsAdmin` | Admin credentials are baked into the abstraction layer. | `Hardcoded credentials referenced inside a Page Object.` |
| PWH-POM-008 | `boolean-returning-verification` | MEDIUM | `pages/LoginPage.ts:isErrorShown` | Returning `false` on timeout converts a failure into a benign value. | `Verification method returns boolean and swallows the timeout cause.` |
| PWH-POM-009 | `unused-page-object-instantiation` | LOW | `tests/architecture.spec.ts:'instantiates page objects it never uses'` | Objects are constructed and never called — noise that suggests an incomplete refactor. | `LoginPage and DashboardPage instantiated but never used.` |
| PWH-POM-010 | `hardcoded-navigation-in-page-object` | MEDIUM | `pages/LoginPage.ts:open`, `pages/DashboardPage.ts:open` | Absolute URLs in the Page Object defeat `baseURL` and `routes.ts`. | `Page Object navigates to a hardcoded absolute URL.` |

## 12. Helper usage — `PWH-HLP`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-HLP-001 | `junk-drawer-module` | MEDIUM | `helpers/common.ts` | Delays, random data, user scoring, retries and UI login in one module with no cohesion. | `helpers/common.ts mixes 5 unrelated responsibilities.` |
| PWH-HLP-002 | `ui-logic-in-generic-helper` | HIGH | `helpers/common.ts:loginViaUi`, `loginViaUiAsAdmin` | Page interaction in a generic helper competes with the Page Object layer. | `UI interaction logic located outside the Page Object layer.` |
| PWH-HLP-003 | `duplicate-helper-functions` | MEDIUM | `helpers/common.ts` | `sleep`/`wait`, `randomString`/`randomEmail`, `loginViaUi`/`loginViaUiAsAdmin` are three duplicate pairs. | `3 pairs of near-duplicate helper functions in one module.` |
| PWH-HLP-004 | `dead-exported-code` | LOW | `helpers/common.ts:unusedFormatter`, `helpers/api.ts:deleteUser`, `fixtures/base.fixture.ts:newRawPage`, `config/routes.ts:LEGACY_ROUTES` | Four exported symbols with zero references anywhere in the repository. | `Exported symbol is never imported (4 occurrences).` |
| PWH-HLP-005 | `mutable-module-state-in-helper` | HIGH | `helpers/common.ts` (`lastError`, `callCounter`, `cache`) | Helper state persists across tests in a worker, making behaviour order-dependent. | `Module-level mutable state in a shared helper (3 bindings).` |

## 13. Duplicate code — `PWH-DUP`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-DUP-001 | `duplicated-test-body` | HIGH | `tests/maintainability.spec.ts` (`add todo alpha/beta/gamma`) | Two 9-line bodies identical except for string literals; should be one parameterised test. | `2 test bodies are 89% identical; use a data-driven loop.` |
| PWH-DUP-002 | `duplicated-login-flow` | HIGH | `pages/LoginPage.ts`, `pages/DashboardPage.ts`, `fixtures/base.fixture.ts`, `helpers/common.ts` | The same login sequence is implemented in 6 places across 4 files. | `Login flow duplicated in 6 locations across 4 files.` |
| PWH-DUP-003 | `duplicated-selector-literals` | MEDIUM | `pages/*`, `fixtures/base.fixture.ts` | The same three selector strings appear in 5 places. | `Selector literals duplicated across modules; extract to a shared map.` |
| PWH-DUP-004 | `duplicated-configuration-constants` | MEDIUM | `config/constants.ts` vs `config/routes.ts` | `https://demo.playwright.dev`, the API base and `/login` are declared twice. | `Constants re-declared in config/routes.ts; single source of truth violated.` |
| PWH-DUP-005 | `duplicated-request-builder` | MEDIUM | `helpers/api.ts:get` vs `post` | Headers, auth and logging are copy-pasted between the two request functions. | `get() and post() duplicate header and logging construction.` |

## 14. Function complexity — `PWH-CX`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-CX-001 | `high-cyclomatic-complexity` | HIGH | `helpers/common.ts:processUserRecord` | ~18 independent branches in one function. | `processUserRecord has cyclomatic complexity 18 (threshold 10).` |
| PWH-CX-002 | `excessive-nesting-depth` | HIGH | `helpers/common.ts:processUserRecord` | 6 levels of nested `if` blocks. | `Nesting depth 6 exceeds the maximum of 3; use guard clauses.` |
| PWH-CX-003 | `oversized-function` | MEDIUM | `helpers/common.ts:processUserRecord`, `tests/maintainability.spec.ts` mega test | Both exceed 50 statements. | `Function length 62 lines exceeds threshold (40).` |
| PWH-CX-004 | `untyped-parameters` | MEDIUM | `helpers/common.ts`, `helpers/api.ts`, `config/routes.ts:buildRoute` | Parameters and return types declared `any`; no compile-time contract. | `Function signature uses 'any' for 3 parameters and the return type.` |
| PWH-CX-005 | `nested-loops-in-test` | MEDIUM | `tests/maintainability.spec.ts` mega test | Nested `for` loops with index arithmetic inside a test body. | `Nested loops with computed indices inside a test body.` |

## 15. Naming conventions — `PWH-NAME`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-NAME-001 | `meaningless-test-names` | MEDIUM | `tests/ui-quality.spec.ts` | `test1`, `test2` carry no information. | `Test names do not follow a 'should <behaviour>' convention.` |
| PWH-NAME-002 | `generic-function-names` | LOW | `helpers/api.ts:get/post`, `helpers/common.ts:wait` | Names describe the mechanism, not the domain intent. | `Generic exported names get/post/wait risk collisions and obscure intent.` |
| PWH-NAME-003 | `inconsistent-file-naming` | LOW | repository-wide | `LoginPage.ts` (PascalCase), `common.ts` (lower), `base.fixture.ts` (dotted), `ui-quality.spec.ts` (kebab). | `4 file-naming conventions in one repository.` |
| PWH-NAME-004 | `mutable-binding-named-as-constant` | MEDIUM | `config/constants.ts:CURRENT_SESSION_TOKEN` | SCREAMING_SNAKE_CASE signals immutability but the binding is a mutable `let`. | `CURRENT_SESSION_TOKEN is declared with 'let' but named as a constant.` |
| PWH-NAME-005 | `single-letter-identifiers` | LOW | `helpers/*`, `tests/*` (`e`, `r`, `u`, `k`, `el`) | Non-descriptive locals reduce readability, especially in catch blocks. | `Single-character identifiers used in 9 locations.` |

## 16. Hardcoded values — `PWH-HC`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-HC-001 | `hardcoded-url-in-test` | HIGH | all 5 spec files, both page objects, `helpers/common.ts` | `https://demo.playwright.dev/...` appears 18 times, bypassing `baseURL` and `routes.ts`. | `Hardcoded absolute URL (20 occurrences); use baseURL and relative paths.` |
| PWH-HC-002 | `hardcoded-credentials-in-code` | CRITICAL | `config/constants.ts`, `tests/ui-quality.spec.ts`, `pages/*`, `fixtures/base.fixture.ts` | Usernames and passwords inlined across source files. | `Hardcoded credential literal detected.` |
| PWH-HC-003 | `magic-numbers` | MEDIUM | all spec files, both page objects | Unexplained literals: `3000`, `1500`, `250`, `7`, `42`, `120`, `30`. | `Unnamed numeric literal used as a timing/iteration value (20+ occurrences).` |
| PWH-HC-004 | `hardcoded-artifact-path` | MEDIUM | `tests/ui-quality.spec.ts` | `./screenshots/dashboard-latest.png` writes outside `outputDir` and is overwritten by every run and worker. | `Screenshot path is hardcoded outside the configured output directory.` |
| PWH-HC-005 | `environment-settings-in-test` | MEDIUM | `tests/configuration.spec.ts` | Viewport, locale and `ignoreHTTPSErrors` set per test instead of in a project. | `Browser context options hardcoded in a test; move to a project config.` |
| PWH-HC-006 | `hardcoded-coordinates` | HIGH | `tests/ui-quality.spec.ts`, `pages/DashboardPage.ts` | Pixel coordinates `(320,240)` / `(640,380)` assume a fixed viewport. | `Hardcoded pixel coordinates in an interaction.` |

## 17. Test data management — `PWH-DATA`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-DATA-001 | `plaintext-passwords-in-test-data` | CRITICAL | `test-data/users.json` | Three password fields committed in cleartext. | `Plaintext password fields in a committed test-data file.` |
| PWH-DATA-002 | `pii-shaped-fields-in-test-data` | HIGH | `test-data/users.json` | `nationalId` and `phone` fields normalise storing PII-shaped data in the repository. | `PII-shaped fields (nationalId, phone) in committed test data.` |
| PWH-DATA-003 | `tokens-in-test-data` | CRITICAL | `test-data/users.json` | JWT-shaped `apiToken` values committed alongside user records. | `Bearer/JWT token literal in a test-data file.` |
| PWH-DATA-004 | `environment-coupling-in-test-data` | MEDIUM | `test-data/users.json` (`environment`, `baseUrl`) | Environment configuration embedded in a data file makes it non-portable. | `Test data file contains environment configuration (baseUrl, environment).` |
| PWH-DATA-005 | `index-based-test-data-access` | MEDIUM | `tests/configuration.spec.ts` | `users.users[0]` breaks if the file is reordered. | `Test data accessed by array index; select by a stable key.` |
| PWH-DATA-006 | `no-test-data-factory` | MEDIUM | repository-wide | No builder/factory; every test hand-rolls or shares static records. | `No test-data factory or builder found; data is static and shared.` |
| PWH-DATA-007 | `unseeded-random-test-data` | HIGH | `helpers/common.ts:randomString/randomEmail` | `Math.random()` with no seed makes failures non-reproducible. | `Unseeded Math.random() generates test data; failures cannot be reproduced.` |
| PWH-DATA-008 | `timestamp-based-test-data` | MEDIUM | `tests/architecture.spec.ts`, `tests/configuration.spec.ts` | `Date.now()` in identifiers produces unrepeatable runs and unbounded data growth. | `Date.now() used to build test data identifiers.` |
| PWH-DATA-009 | `snapshot-without-committed-baseline` | MEDIUM | `tests/maintainability.spec.ts` | `toHaveScreenshot()` with no committed baseline writes one on first run, so the check passes trivially wherever it first executes. | `Visual assertion has no committed baseline; first run self-approves.` |

## 18. Error handling — `PWH-ERR`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-ERR-001 | `empty-catch-block` | CRITICAL | `helpers/common.ts:processUserRecord`, `helpers/api.ts:waitForApiReady`, `tests/reliability.spec.ts` (2×) | Failures are discarded with no log, rethrow, or assertion. | `Empty catch block discards the error (4 occurrences).` |
| PWH-ERR-002 | `catch-returns-fake-success` | CRITICAL | `helpers/api.ts:apiLogin` | On failure it returns `{ token: 'offline-token', ok: true }`, so callers proceed as if login worked. | `Catch block returns a synthetic success value, masking the failure.` |
| PWH-ERR-003 | `unchecked-http-status` | HIGH | `helpers/api.ts:get/post`, `pages/DashboardPage.ts:fetchWidgetsViaApi` | `res.json()` is parsed without checking `res.ok`; a 500 becomes silent bad data. | `HTTP response status is never checked before parsing the body.` |
| PWH-ERR-004 | `swallowed-error-in-retry` | HIGH | `helpers/common.ts:retry` | The last error is stored in module state and never surfaced; the function returns `null`. | `Retry helper discards errors and returns null on exhaustion.` |
| PWH-ERR-005 | `error-logged-without-stack` | MEDIUM | `utils/logger.ts:logError` | `JSON.stringify(error)` on an `Error` yields `{}`; the stack and message are lost. | `Error serialised with JSON.stringify; stack trace is lost.` |
| PWH-ERR-006 | `floating-promise` | HIGH | `tests/reliability.spec.ts:'unhandled promise - missing await'` | An un-awaited `page.click()` races the following assertion and can reject after the test ends. | `Promise returned by page.click() is not awaited.` |
| PWH-ERR-007 | `unsafe-type-assertion` | MEDIUM | `pages/LoginPage.ts:getErrorText` | `as string` hides a possible `null` from `textContent()`. | `Type assertion masks a nullable return value.` |
| PWH-ERR-008 | `raw-timer-in-test` | MEDIUM | `tests/reliability.spec.ts` | A bare `setTimeout` callback fires after the test has completed; any error inside it is unattributable. | `setTimeout() callback escapes the test lifecycle.` |

## 19. Resource cleanup — `PWH-RES`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-RES-001 | `browser-never-closed` | CRITICAL | `tests/reliability.spec.ts` (browser/route test) | A launched browser, context and page leak on every run. | `Browser launched in a test is never closed; process leak per execution.` |
| PWH-RES-002 | `browser-leak-after-context-close` | HIGH | `tests/configuration.spec.ts` (test-data/browser test) | `context.close()` is called but `browser.close()` is not. | `BrowserContext closed but the Browser instance is not.` |
| PWH-RES-003 | `fixture-context-leak` | CRITICAL | `fixtures/base.fixture.ts:adminContext` | A browser is launched per test with no teardown. | `Fixture launches a browser without closing it during teardown.` |
| PWH-RES-004 | `no-teardown-hooks` | HIGH | all spec files | Zero `afterEach` / `afterAll` hooks in the repository. | `No teardown hooks defined in any spec file.` |
| PWH-RES-005 | `orphaned-cleanup-utility` | MEDIUM | `helpers/api.ts:deleteUser` | A cleanup function exists but is never invoked; created entities persist. | `Cleanup helper deleteUser() is defined but never called.` |
| PWH-RES-006 | `route-handler-never-removed` | MEDIUM | `tests/reliability.spec.ts` | `page.route()` is installed with no matching `unroute()`; the interception outlives the assertion it was added for. | `Route handler registered without a corresponding unroute().` |

## 20. Logging — `PWH-LOG`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-LOG-001 | `console-log-based-logging` | MEDIUM | `utils/logger.ts` and 5 consumers | Raw `console.log` cannot be filtered, structured, or routed to a sink. | `Logging implemented with console.log; no structured logger.` |
| PWH-LOG-002 | `no-log-levels` | MEDIUM | `utils/logger.ts` | Info, debug and error all write to stdout at the same level. | `Logger exposes no level control; debug output cannot be suppressed in CI.` |
| PWH-LOG-003 | `credentials-written-to-logs` | CRITICAL | `utils/logger.ts:logCredentials`, `pages/LoginPage.ts:login`, `helpers/api.ts:apiLogin`, `tests/configuration.spec.ts` | Passwords are printed to stdout and captured by CI log storage. | `Credential value written to logs (4 call sites).` |
| PWH-LOG-004 | `response-body-logged` | HIGH | `helpers/api.ts:get/post` | Entire API responses — potentially containing user data — are logged. | `Full HTTP response body logged; may expose sensitive data.` |
| PWH-LOG-005 | `api-key-logged` | CRITICAL | `tests/configuration.spec.ts` | `log('target=' + target + ' key=' + API_KEY)` prints the API key. | `API key interpolated into a log statement.` |
| PWH-LOG-006 | `logging-inside-abstraction-layers` | LOW | `pages/*`, `helpers/*`, `fixtures/*` | Ad-hoc logging scattered through every layer with no correlation to the test. | `Logging calls in Page Objects, helpers and fixtures with no test correlation.` |

## 21. Reporting — `PWH-REP`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-REP-001 | `minimal-reporter-only` | HIGH | `playwright.config.ts:reporter` | `'dot'` alone gives no failure detail, no history, no artifacts. | `Only the 'dot' reporter is configured.` |
| PWH-REP-002 | `no-html-report` | MEDIUM | `playwright.config.ts` | No `html` reporter; failures cannot be triaged from the run output. | `HTML reporter is not configured.` |
| PWH-REP-003 | `no-machine-readable-report` | HIGH | `playwright.config.ts` | No `junit`/`json` reporter; no CI ingestion, no trend analysis, no flake tracking. | `No machine-readable reporter (junit/json) for CI ingestion.` |
| PWH-REP-004 | `no-failure-artifacts` | HIGH | `playwright.config.ts` | Trace, screenshot and video are all `off`, so reports contain no evidence. | `No diagnostic artifacts are captured on failure.` |
| PWH-REP-005 | `no-artifact-publication` | HIGH | `.github/workflows/ci.yml` | The workflow has no `actions/upload-artifact` step; whatever is produced is discarded. | `CI workflow does not upload test reports or traces.` |

## 22. CI configuration — `PWH-CI`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-CI-001 | `no-automatic-trigger` | CRITICAL | `.github/workflows/ci.yml:on` | `workflow_dispatch` only — tests never run on push or pull request, so the suite gates nothing. | `Workflow has no push or pull_request trigger.` |
| PWH-CI-002 | `failures-masked` | CRITICAL | `.github/workflows/ci.yml:continue-on-error` | `continue-on-error: true` makes the job green regardless of test results. | `continue-on-error: true suppresses job failure.` |
| PWH-CI-003 | `outdated-action-versions` | MEDIUM | `.github/workflows/ci.yml` | `actions/checkout@v2` and `actions/setup-node@v1` are deprecated. | `Deprecated action versions: checkout@v2, setup-node@v1.` |
| PWH-CI-004 | `non-deterministic-install` | HIGH | `.github/workflows/ci.yml` | `npm install` without a lockfile resolves a different tree on every run. | `Use 'npm ci' with a committed lockfile for reproducible installs.` |
| PWH-CI-005 | `no-dependency-cache` | LOW | `.github/workflows/ci.yml` | No npm or browser-binary cache; every run re-downloads everything. | `No dependency or browser cache configured.` |
| PWH-CI-006 | `missing-browser-install-step` | HIGH | `.github/workflows/ci.yml` | No `npx playwright install --with-deps`; the run fails or silently uses stale browsers. | `Playwright browsers are never installed in CI.` |
| PWH-CI-007 | `secret-inlined-in-workflow` | CRITICAL | `.github/workflows/ci.yml:env.API_KEY` | A literal API key sits in the workflow instead of `secrets.*`. | `Hardcoded secret in workflow environment; use repository secrets.` |
| PWH-CI-008 | `headed-run-in-ci` | HIGH | `package.json:scripts.test`, `.github/workflows/ci.yml` | `npm test` runs `--headed --workers=1`, which is wrong for a CI agent. | `CI executes the suite headed and single-worker.` |
| PWH-CI-009 | `no-job-timeout` | MEDIUM | `.github/workflows/ci.yml` | No `timeout-minutes`; a hung suite consumes the full runner limit. | `Job has no timeout-minutes; combined with globalTimeout absent, hangs are unbounded.` |
| PWH-CI-010 | `no-sharding-or-matrix` | LOW | `.github/workflows/ci.yml` | No matrix across browsers/OS and no `--shard`; the suite cannot scale. | `No matrix strategy or test sharding configured.` |

## 23. Security — `PWH-SEC`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-SEC-001 | `env-file-committed` | CRITICAL | `.env` | A secrets file is tracked and not gitignored. | `.env is committed to source control.` |
| PWH-SEC-002 | `api-key-in-source` | CRITICAL | `config/constants.ts:API_KEY`, `.env`, `.github/workflows/ci.yml` | An API-key literal (`sk_live_…`) appears in three files. | `Hardcoded API key detected (pattern: sk_live_*).` |
| PWH-SEC-003 | `jwt-in-source` | CRITICAL | `config/constants.ts:BEARER_TOKEN`, `test-data/users.json` | JWT-shaped bearer tokens committed to the repository. | `Hardcoded JWT/bearer token detected.` |
| PWH-SEC-004 | `database-credentials-committed` | CRITICAL | `.env:DB_CONNECTION_STRING` | A connection string with embedded user and password is committed. | `Database connection string with inline credentials.` |
| PWH-SEC-005 | `tls-verification-disabled-globally` | CRITICAL | `helpers/api.ts` | `process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'` is set as an import side effect and disables TLS validation for the whole process. | `NODE_TLS_REJECT_UNAUTHORIZED set to 0; TLS validation disabled process-wide.` |
| PWH-SEC-006 | `web-security-disabled` | HIGH | `playwright.config.ts:launchOptions.args` | `--disable-web-security` removes same-origin enforcement, so the suite cannot detect CORS/CSP regressions. | `Browser launched with --disable-web-security.` |
| PWH-SEC-007 | `secrets-with-hardcoded-fallback` | HIGH | `tests/configuration.spec.ts` | `process.env.APP_PASSWORD \|\| 'Sup3rSecret!2024'` means a missing secret silently falls back to a committed one. | `Environment secret has a hardcoded fallback value.` |
| PWH-SEC-008 | `credentials-embedded-in-url` | CRITICAL | `tests/ui-quality.spec.ts` | `https://admin:Adm1n!Passw0rd@…` puts a password into navigation history, proxy logs and trace files. | `Basic-auth credentials embedded in a URL literal.` |

## 24. Maintainability — `PWH-MNT`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-MNT-001 | `wildcard-dependency-version` | HIGH | `package.json:dependencies.dotenv` | `"*"` accepts any version, including breaking majors. | `Dependency 'dotenv' uses wildcard version '*'.` |
| PWH-MNT-002 | `latest-dependency-tag` | HIGH | `package.json:devDependencies.@playwright/test` | `"latest"` makes the toolchain version non-reproducible run to run. | `Dependency '@playwright/test' pinned to 'latest'.` |
| PWH-MNT-003 | `unpinned-typescript-version` | MEDIUM | `package.json:devDependencies.typescript` | `"^5"` allows any 5.x minor, changing type-check results without a code change. | `Overly broad version range '^5' for typescript.` |
| PWH-MNT-004 | `no-quality-scripts` | HIGH | `package.json:scripts` | Only a `test` script; no `lint`, `typecheck`, `format`, or `report`. | `No lint/typecheck/format scripts; quality gates cannot run locally or in CI.` |
| PWH-MNT-005 | `no-engines-field` | LOW | `package.json` | No Node version constraint; contributors and CI can diverge. | `No 'engines' field declaring the supported Node version.` |
| PWH-MNT-006 | `missing-package-metadata` | LOW | `package.json` | No `description`, `license`, `repository`, or `author`. | `package.json is missing description, license and repository fields.` |
| PWH-MNT-007 | `commented-out-code` | MEDIUM | `tests/maintainability.spec.ts`, `utils/logger.ts`, `fixtures/base.fixture.ts` | Dead code in comments accumulates and misleads readers. | `Commented-out code block (3 occurrences).` |
| PWH-MNT-008 | `unused-local-variables` | LOW | `tests/maintainability.spec.ts:unusedTotal`, `tests/architecture.spec.ts:spareLoginPage`, unused `ROUTES` import in `tests/ui-quality.spec.ts` | Values computed and never read. | `Local variable assigned but never used.` |
| PWH-MNT-009 | `typescript-strict-disabled` | HIGH | `tsconfig.json` | `strict`, `noImplicitAny` and `strictNullChecks` are all false; the compiler catches almost nothing. | `TypeScript strict mode is disabled.` |
| PWH-MNT-010 | `tsconfig-missing-include-exclude` | LOW | `tsconfig.json` | No `include`/`exclude`; the compiler walks the whole tree including build output. | `tsconfig.json defines neither include nor exclude.` |
| PWH-MNT-011 | `pervasive-any-usage` | HIGH | `helpers/*`, `fixtures/base.fixture.ts`, `config/routes.ts`, `tests/*` | 25+ explicit `any` annotations defeat the point of TypeScript. | `Explicit 'any' used 25+ times across 7 files.` |
| PWH-MNT-012 | `import-side-effect` | HIGH | `helpers/api.ts` | Importing the module mutates `process.env`, so behaviour depends on import order. | `Module mutates global process state at import time.` |
| PWH-MNT-013 | `type-error-suppressed` | HIGH | `tests/maintainability.spec.ts` | `// @ts-ignore` silences a real type error instead of fixing it, and hides any future error on that line. | `@ts-ignore suppresses a type error; use @ts-expect-error or fix the type.` |
| PWH-MNT-014 | `unresolved-work-markers` | LOW | `tests/maintainability.spec.ts` | `TODO`, `FIXME` and `HACK` comments with no owner or tracking reference. | `3 unresolved work markers (TODO/FIXME/HACK) with no issue reference.` |

## 25. Readability & documentation — `PWH-DOC`

| ID | Rule Name | Severity | Location | Why it must be detected | Expected analyzer output |
| --- | --- | --- | --- | --- | --- |
| PWH-DOC-001 | `no-test-steps` | MEDIUM | all spec files | Zero `test.step()` calls; long tests produce a flat, unreadable trace. | `No test.step() usage; traces and reports have no logical structure.` |
| PWH-DOC-002 | `undocumented-public-api` | LOW | `pages/*`, `helpers/*` | Exported methods carry no JSDoc describing parameters, returns, or preconditions. | `Exported members lack documentation comments.` |
| PWH-DOC-003 | `comments-describe-what-not-why` | LOW | `helpers/common.ts`, `pages/*` | Comments restate the code instead of explaining intent. | `Comment restates the adjacent statement without adding rationale.` |
| PWH-DOC-004 | `inconsistent-import-style` | LOW | repository-wide | Default, named, namespace and JSON imports mixed with no ordering convention. | `Import statements follow no consistent grouping or ordering.` |
| PWH-DOC-005 | `no-documented-run-prerequisites-in-code` | LOW | `tests/configuration.spec.ts` | The suite reads `APP_PASSWORD` and `TEST_ENV` but no `.env.example` documents them. | `Environment variables consumed with no .env.example or documentation.` |

---

## Scoring template

Copy this table when benchmarking an analyzer.

| Category | Expected | Detected (TP) | Missed (FN) | Coverage |
| --- | --- | --- | --- | --- |
| Project structure | 8 | | | |
| Playwright configuration | 15 | | | |
| Timeout configuration | 10 | | | |
| Retry strategy | 5 | | | |
| Locator quality | 14 | | | |
| Wait strategy | 8 | | | |
| Assertion quality | 11 | | | |
| Test organization | 9 | | | |
| Test isolation | 7 | | | |
| Fixture usage | 6 | | | |
| Page Object usage | 10 | | | |
| Helper usage | 5 | | | |
| Duplicate code | 5 | | | |
| Function complexity | 5 | | | |
| Naming conventions | 5 | | | |
| Hardcoded values | 6 | | | |
| Test data management | 9 | | | |
| Error handling | 8 | | | |
| Resource cleanup | 6 | | | |
| Logging | 6 | | | |
| Reporting | 5 | | | |
| CI configuration | 10 | | | |
| Security | 8 | | | |
| Maintainability | 14 | | | |
| Readability & documentation | 5 | | | |
| **Total** | **200** | | | |

**Severity distribution of expected findings**

| Severity | Count |
| --- | --- |
| CRITICAL | 31 |
| HIGH | 78 |
| MEDIUM | 64 |
| LOW | 27 |

### Notes for analyzer authors

- **Multi-occurrence rules**: several IDs (e.g. `PWH-WAIT-001`, `PWH-HC-001`) legitimately
  fire many times. Score the *rule* as covered once, and separately compare the
  occurrence count against the counts quoted in the "Expected analyzer output" column
  — that measures recall within a rule.
- **Rules requiring cross-file analysis**: `PWH-DUP-002`, `PWH-FIX-001`, `PWH-HLP-004`,
  `PWH-RES-005`, `PWH-LOC-012`, `PWH-DUP-004`. An analyzer that only inspects single
  files cannot detect these — track them as a separate capability tier.
- **Rules requiring repository-level absence checks**: `PWH-STRUCT-001..006`,
  `PWH-LOC-009`, `PWH-RES-004`, `PWH-DATA-006`, `PWH-ORG-007`, `PWH-DOC-001`.
  These fire on what is *missing*, which is a distinct detection mechanism from
  pattern-matching what is present.
- **False positives are data too.** If an analyzer reports something not listed here
  and the finding is legitimate, add it as a new ID rather than counting it against
  the tool.
- **Duplicate test titles are deliberately absent.** They were tried and removed:
  the Playwright runner rejects them at collection time (`Error: duplicate test
  title`), so the whole suite fails to load. A duplicate-title rule is therefore
  not a meaningful static finding for a Playwright repository — the framework is
  already the governance layer. Do not add one.
- **Secret literals are deliberately pattern-broken.** The `sk_live_` value in
  `PWH-SEC-002` contains underscores so that it does *not* match GitHub's Stripe
  secret-scanning regex (`sk_live_[0-9a-zA-Z]{24,}`) — otherwise push protection
  rejects any commit of this repository. The literal is still an obvious hardcoded
  credential and any secret-detection rule based on prefix matching, entropy, or
  assignment-to-`API_KEY` should fire on it. If you are benchmarking an analyzer
  specifically for *provider-format* key detection, restore a conformant literal
  locally and keep that commit unpushed.
