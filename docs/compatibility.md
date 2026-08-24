# Compatibility

This package is tested against the following baseline:

| Component | Baseline | Role |
| --- | --- | --- |
| Pi CLI | `0.84.2` | Extension host, session lifecycle, UI status surface |
| OpenSpec CLI | `1.6.0` | Project-level static change artifacts |
| Ouroboros | `main@75b8d5f83760c5904ba655b5a4a8291931e72f76` | Runtime workflow, Seed, evaluation, Ledger, and evolution |

## Integration boundary

`obos-pi` does not import or bundle private OpenSpec or Ouroboros source. It uses:

- OpenSpec's project files and supported CLI workflow for static artifacts.
- Ouroboros' documented Pi runtime contract for dynamic execution.
- Pi's public Extension API for commands, session events, status, and UI.

The first runtime adapter targets Ouroboros' Pi runtime. The documented execution shape is:

```text
pi --mode json [--model MODEL] [--session SESSION_ID]
  [--append-system-prompt SYSTEM] [--tools TOOLS] [--no-tools] PROMPT
```

The adapter must treat these as runtime events rather than assuming process exit status is sufficient:

- `session`
- `message_update` / `text_delta`
- `message_end`
- `turn_end`
- `agent_end`
- assistant `stopReason: "error"`

Ouroboros may report a provider failure through a JSON event while the child process exits with status `0`; this is a runtime failure.

## Prerequisites

- Pi is installed and authenticated.
- Ouroboros is installed and configured with `runtime_backend: pi` when it owns execution.
- Python `>=3.12` is available for Ouroboros.
- `pi` is on `PATH`, or Ouroboros is configured with `orchestrator.pi_cli_path` / `OUROBOROS_PI_CLI_PATH`.

## Compatibility policy

The baseline is a tested integration point, not a promise that every future upstream version is compatible. A release that changes the supported runtime event shape, command flags, session behavior, or OpenSpec artifact contract must update this document and the protocol fixtures before claiming support.

Interactive Pi UI commands are not assumed to work inside Ouroboros-launched headless JSON mode. The extension must report unsupported capabilities instead of silently emulating them.
