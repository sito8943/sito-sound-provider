export const toWindowWithWebkitAudio = (
  value: Window,
): Window & { webkitAudioContext?: typeof AudioContext } =>
  value as Window & { webkitAudioContext?: typeof AudioContext };

export function getInitialValue<T>(initialValue: T | (() => T)): T {
  if (typeof initialValue === "function") {
    return (initialValue as () => T)();
  }

  return initialValue;
}

/**
 * Rejections that are normal during playback: autoplay blocked before a user
 * gesture (`NotAllowedError`) or `play()` interrupted by `pause()` (`AbortError`).
 */
export function isExpectedAudioError(error: unknown): boolean {
  const name =
    typeof error === "object" && error !== null ? (error as { name?: unknown }).name : undefined;

  return name === "NotAllowedError" || name === "AbortError";
}

/**
 * Forwards unexpected audio errors to `onError`. Expected rejections stay
 * silent and a throwing `onError` never propagates.
 */
export function reportAudioError(
  error: unknown,
  context: string,
  onError?: (error: unknown, context: string) => void,
): void {
  if (!onError || isExpectedAudioError(error)) {
    return;
  }

  try {
    onError(error, context);
  } catch {
    // A faulty onError handler must not break playback.
  }
}

/** Awaits an audio promise without ever rejecting; failures go to `reportAudioError`. */
export function safeAudioCall(
  promise: Promise<unknown> | undefined,
  context: string,
  onError?: (error: unknown, context: string) => void,
): void {
  void Promise.resolve(promise).catch((error: unknown) => {
    reportAudioError(error, context, onError);
  });
}

/** `audio.play()` that never rejects. */
export function safePlay(
  audio: HTMLAudioElement,
  context: string,
  onError?: (error: unknown, context: string) => void,
): void {
  safeAudioCall(audio.play(), context, onError);
}
