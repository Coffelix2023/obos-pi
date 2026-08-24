# obos-pi

Pi integration for OpenSpec-aware Ouroboros workflows.

`obos-pi` provides one `/obos` entry point for project bootstrap, unified planning, Ouroboros execution, and Pi-native status feedback. It keeps OpenSpec as the static project contract and Ouroboros as the dynamic runtime contract.

## Install

From a local checkout:

```bash
pi install /absolute/path/to/obos-pi
```

From a published Git repository:

```bash
pi install git:github.com/<owner>/obos-pi@v0.1.0
```

Review extension source before installing. Pi extensions execute with the host user's system permissions.

## Prerequisites

- Pi CLI `0.84.2` or a compatible release.
- OpenSpec CLI `1.6.0` or a compatible release.
- Ouroboros configured for the Pi runtime.
- Pi provider authentication completed through Pi's normal `/login` flow.
- Python `>=3.12` for Ouroboros.

See [docs/compatibility.md](docs/compatibility.md) for the tested baseline and runtime contract.

## First Use

In a project, run:

```text
/obos
```

The extension detects OpenSpec, project rules, and Ouroboros availability. If OpenSpec is missing, it previews the minimal files and asks for confirmation before writing anything.

Use the quick paths:

```text
/obos plan <request>
/obos run
/obos status
/obos cancel
/obos resume
```

Planning and execution are separate confirmations. If Ouroboros is unavailable, plan-only mode remains available and no Run is simulated.

## Bottom Status Bar

The Pi footer shows a compact three-layer state:

```text
Spec: obos-pi · Run: evaluating · Pi: attached
```

When no workflow is active:

```text
Obos: ready
```

Detailed errors and actions remain in the console; secrets and raw sensitive tool output are never placed in the status bar.

## Architecture

```text
Pi + obos-pi
  ├── OpenSpec: proposal/design/specs/tasks (project truth)
  └── Ouroboros: Seed/Run/Evaluate/Ledger/Evolve (runtime truth)
```

The package does not copy private upstream source or create a third workflow database. Pi session entries contain only non-secret references needed for recovery.

## Development

```bash
npm install --ignore-scripts
npm run check
npm test
```

## Security and Rollback

Inspect the package before installation. Do not place credentials in project files, session entries, or issue reports. Remove the package with `pi remove` or disable it from Pi settings; removing the extension does not delete OpenSpec artifacts or Ouroboros data.

## License

MIT. OpenSpec and Ouroboros remain external projects with their own ownership and licensing terms.
