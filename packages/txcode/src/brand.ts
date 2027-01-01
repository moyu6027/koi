/** The fork's identity and defaults. Upstream files import these by relative path. */
export const BRAND = {
  name: "TX Code",
  monogram: "TX",
  slug: "txcode",
  bundleId: "local.txcode.app",
  homeDirectoryName: ".txcode",
  /**
   * `owner/repo` that serves releases. GitHub logins cannot contain a dot, so this placeholder can
   * never resolve to a repository somebody else registers.
   */
  releaseRepository: "txcode.invalid/txcode",
} as const;

export const FORK_DEFAULT_RUNTIME_MODE = "auto-accept-edits";
export const FORK_DEFAULT_TELEMETRY_TIER = "off";

/** The monogram in upstream's wordmark view box (15.5309 37 94.3941 56.96). */
export const WORDMARK_PATH =
  "M33.4509 93V47.56H15.5309V37H64.3309V47.56H46.4109V93H33.4509ZM68.5 37H82.5L89.2 53L95.9 37H109.9L96.5 65L109.9 93H95.9L89.2 77L82.5 93H68.5L81.9 65Z";
