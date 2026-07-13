import { describe, expect, it, afterEach } from "vitest";
import { installMockMediaDevices } from "@/test/mocks/media-devices";
import { MediaRecorderEngine } from "@/infrastructure/recording/media-recorder-engine";
import { SessionStorageRecordingRepository } from "@/infrastructure/recording/recording-repository";

describe("MediaRecorderEngine", () => {
  const teardown = installMockMediaDevices();

  afterEach(() => {
    teardown();
  });

  it("requests permission and reaches ready state", async () => {
    const engine = new MediaRecorderEngine(
      {},
      { repository: new SessionStorageRecordingRepository() },
    );
    const state = await engine.requestPermission();
    expect(state).toBe("granted");
    expect(engine.getSession().status).toBe("ready");
    engine.dispose();
  });
});
