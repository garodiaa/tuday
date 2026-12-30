export const TIMEOUT_CODE = "tuday/timeout";

export function timeoutError(message) {
  return Object.assign(new Error(message), { code: TIMEOUT_CODE });
}
