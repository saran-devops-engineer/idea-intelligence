import type { RecordingRepository } from "@/domain/ports/recording";
import type { RecordingSession } from "@/domain/entities/recording";

const STORAGE_KEY = "ii-recording-session";
const ABANDONED_KEY = "ii-recording-abandoned";

export class SessionStorageRecordingRepository implements RecordingRepository {
  getActiveSession(): RecordingSession | null {
    if (typeof sessionStorage === "undefined") return null;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as RecordingSession;
    } catch {
      return null;
    }
  }

  async saveActiveSession(session: RecordingSession): Promise<void> {
    if (typeof sessionStorage === "undefined") return;
    const serializable = { ...session, blob: null };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  }

  async clearActiveSession(): Promise<void> {
    if (typeof sessionStorage === "undefined") return;
    const existing = this.getActiveSession();
    if (existing && !["saved", "cancelled"].includes(existing.status)) {
      await this.pushAbandoned(existing);
    }
    sessionStorage.removeItem(STORAGE_KEY);
  }

  async listAbandonedSessions(): Promise<RecordingSession[]> {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(ABANDONED_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as RecordingSession[];
    } catch {
      return [];
    }
  }

  async cleanupAbandoned(maxAgeMs: number): Promise<number> {
    const list = await this.listAbandonedSessions();
    const cutoff = Date.now() - maxAgeMs;
    const kept = list.filter((s) => new Date(s.updatedAt).getTime() >= cutoff);
    const removed = list.length - kept.length;
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(ABANDONED_KEY, JSON.stringify(kept));
    }
    return removed;
  }

  private async pushAbandoned(session: RecordingSession): Promise<void> {
    if (typeof localStorage === "undefined") return;
    const list = await this.listAbandonedSessions();
    list.push({ ...session, blob: null });
    localStorage.setItem(ABANDONED_KEY, JSON.stringify(list.slice(-10)));
  }
}
