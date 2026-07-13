/** Session-scoped AI memory — not persisted long-term in Phase 6. */
export class SessionMemory {
  private readonly notes = new Map<string, Record<string, unknown>>();

  set(sessionId: string, key: string, value: unknown): void {
    const current = this.notes.get(sessionId) ?? {};
    current[key] = value;
    this.notes.set(sessionId, current);
  }

  get<T>(sessionId: string, key: string): T | undefined {
    return this.notes.get(sessionId)?.[key] as T | undefined;
  }

  getAll(sessionId: string): Record<string, unknown> {
    return { ...(this.notes.get(sessionId) ?? {}) };
  }

  clear(sessionId: string): void {
    this.notes.delete(sessionId);
  }
}

export const sessionMemory = new SessionMemory();
