export const TIMEOUT_CODE = "tuday/timeout";
export const CRASH_CODE = "tuday/crash";

export function timeoutError(message) {
  return Object.assign(new Error(message), { code: TIMEOUT_CODE });
}
