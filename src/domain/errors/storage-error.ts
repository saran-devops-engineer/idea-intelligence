import { ZodError } from "zod";
import { AppError, type AppErrorCode } from "@/domain/errors/app-error";

export type StorageErrorCode = Extract<
  AppErrorCode,
  "db_unavailable" | "corrupted_data" | "migration_failed" | "repository_failed" | "not_found"
>;

export class StorageError extends AppError {
  constructor(code: StorageErrorCode, message: string, cause?: unknown) {
    super(code, message, cause);
    this.name = "StorageError";
  }
}

export function isStorageError(error: unknown): error is StorageError {
  return error instanceof StorageError;
}

export function validationErrorFromZod(error: ZodError, entity: string): StorageError {
  const detail = error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
  return new StorageError("corrupted_data", `Invalid ${entity}: ${detail}`, error);
}

export function wrapRepositoryError(operation: string, error: unknown): StorageError {
  if (error instanceof StorageError) return error;
  if (error instanceof DOMException && error.name === "QuotaExceededError") {
    return new StorageError("db_unavailable", "Storage quota exceeded.", error);
  }
  if (error instanceof Error && /indexeddb|database/i.test(error.message)) {
    return new StorageError("db_unavailable", "IndexedDB is unavailable.", error);
  }
  return new StorageError("repository_failed", `Repository operation failed: ${operation}`, error);
}

export const STORAGE_ERROR_MESSAGES: Record<StorageErrorCode, string> = {
  db_unavailable: "Local storage is unavailable. Check browser settings and try again.",
  corrupted_data: "Stored data failed validation. Reset or re-import your backup.",
  migration_failed: "Database migration failed. Contact support or reset local data.",
  repository_failed: "A storage operation failed. Please retry.",
  not_found: "The requested item was not found.",
};

export function userMessageForStorage(error: unknown): string {
  if (error instanceof StorageError) {
    return STORAGE_ERROR_MESSAGES[error.code as StorageErrorCode];
  }
  if (error instanceof AppError) {
    return error.message;
  }
  return STORAGE_ERROR_MESSAGES.repository_failed;
}
