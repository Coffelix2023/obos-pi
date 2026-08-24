import { spawn, type ChildProcessByStdio } from "node:child_process";
import type { Readable } from "node:stream";
import { createInterface } from "node:readline";
import type {
  ObosStage,
  OuroborosAdapter,
  RedactedDiagnostic,
  RunRef,
  RuntimeEvent,
  SeedRef,
  UnifiedChangeModel,
} from "./contracts.ts";

export interface PiRuntimeOptions {
  executable?: string;
  model?: string;
  systemPrompt?: string;
  tools?: string[];
}

interface PiJsonEvent {
  type?: string;
  session?: string;
  message?: {
    role?: string;
    stopReason?: string;
    content?: Array<{ type?: string; text?: string }>;
  };
  assistantMessageEvent?: { type?: string; delta?: string; text?: string };
}

function diagnostic(
  code: string,
  message: string,
  retryable = false,
): RedactedDiagnostic {
  return { kind: "pi", code, message, retryable };
}

function textFrom(event: PiJsonEvent): string | undefined {
  const delta =
    event.assistantMessageEvent?.delta ?? event.assistantMessageEvent?.text;
  if (delta) return delta;
  return (
    event.message?.content
      ?.filter((item) => item.type === "text")
      .map((item) => item.text ?? "")
      .join("") || undefined
  );
}

function stageFor(event: PiJsonEvent): ObosStage {
  if (event.type === "turn_end" || event.type === "agent_end")
    return "completed";
  if (event.type === "message_update" || event.type === "message_end")
    return "running";
  return "running";
}

export class PiRuntimeAdapter implements OuroborosAdapter {
  readonly version = "pi-json-0.1";
  private process?: ChildProcessByStdio<null, Readable, Readable>;
  private runId?: string;
  private readonly options: PiRuntimeOptions;

  constructor(options: PiRuntimeOptions = {}) {
    this.options = options;
  }

  async createSeed(_model: UnifiedChangeModel): Promise<SeedRef> {
    throw new Error(
      "Seed authoring must be delegated to the Ouroboros authoring API",
    );
  }

  async *run(
    seed: SeedRef,
    options: { cwd?: string; signal?: AbortSignal } = {},
  ): AsyncIterable<RuntimeEvent> {
    if (options.signal?.aborted) {
      yield {
        operationId: seed.id,
        type: "terminal",
        stage: "cancelled",
        diagnostic: diagnostic("CANCELLED", "Pi run cancelled by user", true),
      };
      return;
    }
    if (!seed.path) {
      yield {
        operationId: seed.id,
        type: "error",
        stage: "failed",
        diagnostic: diagnostic(
          "SEED_PATH_REQUIRED",
          "A Seed path is required for Pi JSON mode",
        ),
      };
      return;
    }

    const args = ["--mode", "json"];
    if (this.options.model) args.push("--model", this.options.model);
    args.push("--session", seed.id, seed.path);
    const child = spawn(this.options.executable ?? "pi", args, {
      cwd: options.cwd,
      stdio: ["ignore", "pipe", "pipe"],
    });
    this.process = child;
    this.runId = seed.id;
    let cancelled = options.signal?.aborted ?? false;
    const abort = () => {
      cancelled = true;
      child.kill("SIGTERM");
    };
    options.signal?.addEventListener("abort", abort, { once: true });
    child.stderr.resume();
    try {
      const lines = createInterface({ input: child.stdout });
      for await (const line of lines) {
        let event: PiJsonEvent;
        try {
          event = JSON.parse(line) as PiJsonEvent;
        } catch {
          yield {
            operationId: seed.id,
            type: "error",
            stage: "failed",
            diagnostic: diagnostic(
              "INVALID_JSONL",
              "Pi emitted an invalid JSONL event",
            ),
          };
          continue;
        }
        if (event.type === "session") {
          yield {
            operationId: seed.id,
            type: "session",
            stage: "running",
            message: event.session,
          };
          continue;
        }
        const text = textFrom(event);
        if (event.message?.stopReason === "error") {
          yield {
            operationId: seed.id,
            type: "error",
            stage: "failed",
            message: text,
            diagnostic: diagnostic(
              "PI_PROVIDER_ERROR",
              text ?? "Pi reported a provider error",
              true,
            ),
          };
          continue;
        }
        yield {
          operationId: seed.id,
          type:
            event.type === "turn_end" || event.type === "agent_end"
              ? "terminal"
              : "message",
          stage: stageFor(event),
          message: text,
        };
      }
      const exitCode = await new Promise<number | null>((resolve) =>
        child.once("close", resolve),
      );
      if (cancelled) {
        yield {
          operationId: seed.id,
          type: "terminal",
          stage: "cancelled",
          diagnostic: diagnostic("CANCELLED", "Pi run cancelled by user", true),
        };
      } else if (exitCode !== 0) {
        yield {
          operationId: seed.id,
          type: "error",
          stage: "failed",
          diagnostic: diagnostic(
            "PI_EXIT",
            `Pi exited with status ${exitCode}`,
            true,
          ),
        };
      } else {
        yield {
          operationId: seed.id,
          type: "terminal",
          stage: "completed",
          message: "Pi run completed",
        };
      }
    } finally {
      options.signal?.removeEventListener("abort", abort);
      this.process = undefined;
      this.runId = undefined;
    }
  }

  async cancel(runId: string): Promise<void> {
    if (this.runId === runId) this.process?.kill("SIGTERM");
  }

  async status(runId: string): Promise<RunRef> {
    return {
      id: runId,
      status: this.runId === runId ? "running" : "stale",
      stage: this.runId === runId ? "running" : "failed",
    };
  }
}
