<p align="center">
  <a href="https://hyphen.ai" rel="noopener" target="_blank"><img width="150" src="packages/components/public/images/logo.png" alt="Hyphen logo"></a></p>
</p>

<h1 align="center" style="border-bottom: none;">Hyphen Design System</h1>
<h3 align="center">

  The monorepo for Hyphen's design system packages

</h3>

## Packages

| Package | Description |
| --- | --- |
| [`@hyphen/hyphen-components`](packages/components) | A [React](https://reactjs.org/) component library to power all Hyphen UI |
| [`@hyphen/hyphen-design-tokens`](packages/design-tokens) | Design tokens (color, spacing, typography, icons, logos) that power all Hyphen UIs |

Both packages are versioned and released together: one GitHub release
publishes both to npm with the same version.

## Quick Start (consumers)

`pnpm add @hyphen/hyphen-components`

See the [components README](packages/components/README.md) for usage,
global CSS imports, and documentation links.

Design tokens can also be consumed directly on other platforms:
`pnpm add @hyphen/hyphen-design-tokens` — see the
[design tokens README](packages/design-tokens/README.md).

## Development

This is a [pnpm workspace](https://pnpm.io/workspaces). All commands run
from the repo root:

```sh
pnpm install          # install all workspace dependencies
pnpm build            # build design tokens, then components
pnpm test             # build tokens, then run component type checks and unit tests
pnpm lint             # lint all packages
pnpm storybook        # run the component Storybook locally
```

The component workspace uses TypeScript 6.0 and targets ES2020, matching the
component bundle. Local development uses Node.js 24.11+ on the 24.x line or
Node.js 26.x. CI uses Node.js 24, matching Hyphen App and the release workflow.

### Visual changes

The **Visual Diff** check screenshots every Storybook story on `main` and on
your pull request, in light, dark and mobile layouts, and fails if any pixel
differs. Remote images are blocked so results don't depend on the network.

If it fails, open the run and download the `visual-diff` artifact. Unzip it and
open `index.html` to see before, after and diff images side by side.

- **Not intended:** fix it and push again.
- **Intended:** add the `visual-change-approved` label to the pull request. The
  check reruns and passes. Approval covers only that run, so after another push
  or a change to the pull request's other labels, remove the label and add it
  again.

A story that fails to render always fails the check, even with the label.

To compare two Storybook builds locally, using your installed Chrome:

```sh
node packages/components/scripts/visual-diff/run.cjs \
  <before>/storybook-static <after>/storybook-static <new-output-folder>
```

### Dependency release policy

pnpm will not resolve dependency versions published within the previous seven
days. This policy covers direct and transitive dependencies and is verified
against the lockfile in CI.

If an urgent security fix cannot wait for the quarantine period, add only the
exact package version to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`.
Explain the exception in the pull request and remove it once the version is
seven days old. Do not add package-wide or scope-wide exclusions.

Changing a color, icon, or any other token is now a normal PR to this
repo: edit the sources in `packages/design-tokens` (token JSON in
`tokens/`, icon SVGs in `assets/icons`) and the same PR can update the
components that use them.

## Releasing

Releases are automated with [semantic-release](https://github.com/semantic-release/semantic-release)
from conventional commit messages. When a GitHub release is published,
the Release workflow stamps the tag's version into both packages and
publishes them to npm in dependency order.
