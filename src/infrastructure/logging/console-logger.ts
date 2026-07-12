import type { Logger, LogLevel } from "@/domain/ports/logger";

function emit(level: LogLevel, message: string, context?: Record<string, unknown>): void {
  const payload = context ? { message, ...context } : { message };
  switch (level) {
    case "debug":
      console.debug("[idea-intelligence]", payload);
      break;
    case "info":
      console.info("[idea-intelligence]", payload);
      break;
    case "warn":
      console.warn("[idea-intelligence]", payload);
      break;
    case "error":
      console.error("[idea-intelligence]", payload);
      break;
  }
}

export class ConsoleLogger implements Logger {
  debug(message: string, context?: Record<string, unknown>): void {
    emit("debug", message, context);
  }
  info(message: string, context?: Record<string, unknown>): void {
    emit("info", message, context);
  }
  warn(message: string, context?: Record<string, unknown>): void {
    emit("warn", message, context);
  }
  error(message: string, context?: Record<string, unknown>): void {
    emit("error", message, context);
  }
}

export const logger = new ConsoleLogger();
