export function getEnv(key) {
  const fromVite = import.meta?.env ? import.meta.env[key] : undefined;
  if (fromVite != null && fromVite !== "") return fromVite;

  const fromProcess =
    typeof globalThis !== "undefined" &&
    globalThis.process &&
    globalThis.process.env &&
    globalThis.process.env[key];

  return fromProcess;
}

export function getEnvOrDefault(key, defaultValue) {
  const value = getEnv(key);
  return value == null || value === "" ? defaultValue : value;
}
