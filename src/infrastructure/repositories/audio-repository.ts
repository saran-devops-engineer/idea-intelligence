import type { AudioRepository } from "@/domain/repositories/types";
import { db } from "@/infrastructure/db/dexie";

export class DexieAudioRepository implements AudioRepository {
  async save(key: string, blob: Blob): Promise<void> {
    await db.audio.put({ key, blob, createdAt: new Date().toISOString() });
  }

  async get(key: string): Promise<Blob | undefined> {
    const row = await db.audio.get(key);
    return row?.blob;
  }

  async delete(key: string): Promise<void> {
    await db.audio.delete(key);
  }
}

export const audioRepository = new DexieAudioRepository();
