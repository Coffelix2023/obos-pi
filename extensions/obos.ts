import type {
  ExtensionAPI,
  ExtensionContext,
} from "@earendil-works/pi-coding-agent";
import { formatStatusBar } from "../src/status-bar.ts";
import type { ObosStatus } from "../src/contracts.ts";

const COMMANDS = {
  plan: "Create or review an OpenSpec plan",
  run: "Run the confirmed Ouroboros Seed",
  status: "Show Obos workflow status",
  cancel: "Cancel the active Obos Run",
  resume: "Resume a recoverable Obos Run",
} as const;

export default function obosExtension(pi: ExtensionAPI): void {
  const status: ObosStatus = {
    spec: { state: "unbound" },
    run: { state: "unbound" },
    pi: { state: "attached" },
  };

  function updateStatus(ctx: ExtensionContext): void {
    ctx.ui.setStatus("obos", ctx.ui.theme.fg("muted", formatStatusBar(status)));
  }

  pi.on("session_start", (_event, ctx) => {
    status.pi = { state: "attached", cwd: ctx.cwd };
    updateStatus(ctx);
  });

  pi.registerCommand("obos", {
    description: "Open the Obos workflow console",
    getArgumentCompletions: () =>
      Object.entries(COMMANDS).map(([name, description]) => ({
        value: name,
        label: name,
        description,
      })),
    handler: async (args, ctx) => {
      updateStatus(ctx);
      const action = args?.trim().split(/\s+/, 1)[0] ?? "";
      if (action in COMMANDS) {
        ctx.ui.notify(`Obos '${action}' is not connected yet.`, "info");
        return;
      }
      const selected = await ctx.ui.select("Obos workflow", [
        "Bootstrap",
        "Plan",
        "Run",
        "Status",
        "History",
        "Return",
      ]);
      if (selected && selected !== "Return")
        ctx.ui.notify(
          `Obos '${selected.toLowerCase()}' is not connected yet.`,
          "info",
        );
    },
  });
}
