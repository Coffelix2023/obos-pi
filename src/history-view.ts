import type { HistoryRecord } from "./history.ts";

export interface LinkedHistoryRecord extends HistoryRecord {
  source: "openspec" | "ouroboros";
  sensitive?: boolean;
}

export function linkHistory(
  changes: HistoryRecord[],
  runtime: HistoryRecord[],
): LinkedHistoryRecord[] {
  return [
    ...changes.map((record) => ({ ...record, source: "openspec" as const })),
    ...runtime.map((record) => ({ ...record, source: "ouroboros" as const })),
  ].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

export function redactHistory(
  records: LinkedHistoryRecord[],
): LinkedHistoryRecord[] {
  return records.map((record) => ({
    ...record,
    summary: record.sensitive ? "[redacted]" : record.summary,
  }));
}
