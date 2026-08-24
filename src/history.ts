export interface HistoryRecord {
  id: string;
  kind: "change" | "seed" | "run" | "event" | "evaluation";
  timestamp: string;
  status?: string;
  parentId?: string;
  summary?: string;
}

export interface HistoryAdapter {
  list(filter?: {
    kind?: HistoryRecord["kind"];
    parentId?: string;
  }): Promise<HistoryRecord[]>;
  get(id: string): Promise<HistoryRecord | undefined>;
}

export class UnsupportedHistoryAdapter implements HistoryAdapter {
  async list(): Promise<HistoryRecord[]> {
    return [];
  }

  async get(_id: string): Promise<HistoryRecord | undefined> {
    return undefined;
  }
}
