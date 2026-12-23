import { describe, expect, it, vi } from "vitest";
import {
  getInitialValue,
  isExpectedAudioError,
  reportAudioError,
  safeAudioCall,
  safePlay,
} from "./utils.js";

describe("getInitialValue", () => {
  it("returns the literal value when provided", () => {
    expect(getInitialValue(42)).toBe(42);
  });

  it("executes and returns the result of a factory function", () => {
    expect(getInitialValue(() => "hello")).toBe("hello");
  });
});

const named = (name: string) => new DOMException("x", name);

describe("isExpectedAudioError", () => {
  it("flags autoplay and abort rejections", () => {
    expect(isExpectedAudioError(named("NotAllowedError"))).toBe(true);
    expect(isExpectedAudioError(named("AbortError"))).toBe(true);
  });

  it("does not flag other errors", () => {
    expect(isExpectedAudioError(named("NotSupportedError"))).toBe(false);
    expect(isExpectedAudioError(new Error("boom"))).toBe(false);
    expect(isExpectedAudioError(null)).toBe(false);
  });
});

describe("reportAudioError", () => {
  it("stays silent for expected errors", () => {
    const onError = vi.fn();
    reportAudioError(named("NotAllowedError"), "ctx", onError);
    reportAudioError(named("AbortError"), "ctx", onError);
    expect(onError).not.toHaveBeenCalled();
  });

  it("reports other errors with context", () => {
    const onError = vi.fn();
    const error = named("NotSupportedError");
    reportAudioError(error, "music.play", onError);
    expect(onError).toHaveBeenCalledWith(error, "music.play");
  });

  it("does not throw without handler or with a throwing handler", () => {
    expect(() => reportAudioError(new Error("x"), "ctx")).not.toThrow();
    expect(() =>
      reportAudioError(new Error("x"), "ctx", () => {
        throw new Error("handler");
      }),
    ).not.toThrow();
  });
});

describe("safeAudioCall / safePlay", () => {
  it("never rejects and reports unexpected failures", async () => {
    const onError = vi.fn();
    const error = new Error("decode");
    const audio = { play: () => Promise.reject(error) } as HTMLAudioElement;

    safePlay(audio, "clip.play", onError);
    await Promise.resolve();
    await Promise.resolve();

    expect(onError).toHaveBeenCalledWith(error, "clip.play");
  });

  it("ignores autoplay rejections and undefined promises", async () => {
    const onError = vi.fn();
    safeAudioCall(Promise.reject(named("NotAllowedError")), "ctx", onError);
    safeAudioCall(undefined, "ctx", onError);
    await Promise.resolve();
    await Promise.resolve();
    expect(onError).not.toHaveBeenCalled();
  });
});
