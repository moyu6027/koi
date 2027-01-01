/** The fork's identity and defaults. Upstream files import these by relative path. */
export const BRAND = {
  name: "Koi",
  monogram: "KOI",
  slug: "koi",
  bundleId: "local.koi.app",
  homeDirectoryName: ".koi",
  /**
   * `owner/repo` that serves releases. GitHub logins cannot contain a dot, so this placeholder can
   * never resolve to a repository somebody else registers.
   */
  releaseRepository: "koi.invalid/koi",
} as const;

export const FORK_DEFAULT_RUNTIME_MODE = "auto-accept-edits";
export const FORK_DEFAULT_TELEMETRY_TIER = "off";

/** The monogram in upstream's wordmark view box (15.5309 37 94.3941 56.96). */
export const WORDMARK_PATH =
  "M15.5309 37H27.5V60L41.5 37H55L39.5 61.5L56 93H42.5L31.5 71.5L27.5 77.5V93H15.5309ZM74.5 37C85.5 37 92.5 45 92.5 65C92.5 85 85.5 93.5 74.5 93.5C63.5 93.5 56.5 85 56.5 65C56.5 45 63.5 37 74.5 37ZM74.5 47C70.5 47 68.5 52 68.5 65C68.5 78 70.5 83 74.5 83C78.5 83 80.5 78 80.5 65C80.5 52 78.5 47 74.5 47ZM97.9 37H109.9V93H97.9Z";
