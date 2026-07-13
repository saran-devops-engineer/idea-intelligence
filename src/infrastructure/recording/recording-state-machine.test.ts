import { describe, expect, it } from "vitest";
import {
  canTransition,
  assertTransition,
} from "@/infrastructure/recording/recording-state-machine";

describe("recording state machine", () => {
  it("allows ready to recording", () => {
    expect(canTransition("ready", "recording")).toBe(true);
  });

  it("allows recording to paused and stopped", () => {
    expect(canTransition("recording", "paused")).toBe(true);
    expect(canTransition("recording", "stopped")).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(() => assertTransition("idle", "recording")).toThrow();
  });

  it("allows stopped to saving", () => {
    expect(canTransition("stopped", "saving")).toBe(true);
  });
});
