import { BRAND, FORK_DEFAULT_RUNTIME_MODE, FORK_DEFAULT_TELEMETRY_TIER } from "./brand.ts";

export interface Seam {
  /** Repo-relative upstream file. */
  readonly file: string;
  readonly from: string;
  readonly to: string;
}

const { bundleId, name, slug } = BRAND;

/**
 * Identity strings and defaults replaced while bundling, so upstream sources and their tests stay untouched.
 * Only for files that always run from a bundle. Each `from` must occur exactly once.
 */
export const SEAMS: ReadonlyArray<Seam> = [
  // The wordmark already spells the whole name.
  {
    file: "apps/web/src/components/sidebar/SidebarChrome.tsx",
    from: '{"Code"}',
    to: "{null}",
  },
  {
    file: "apps/web/src/components/ui/standalone-page.tsx",
    from: '<span className="text-lg font-medium tracking-tight">Code</span>',
    to: "{null}",
  },
  {
    file: "apps/web/src/components/settings/ScheduledTasksSettings.tsx",
    from: 'runtimeMode: "full-access",',
    to: `runtimeMode: "${FORK_DEFAULT_RUNTIME_MODE}",`,
  },
  {
    file: "apps/desktop/src/backend/DesktopBackendRecoveryDirectory.ts",
    from: '"t3code-backend-recovery"',
    to: `"${slug}-backend-recovery"`,
  },
  {
    file: "packages/contracts/src/settings.ts",
    from: 'DEFAULT_TELEMETRY_TIER: TelemetryTier = "minimal"',
    to: `DEFAULT_TELEMETRY_TIER: TelemetryTier = "${FORK_DEFAULT_TELEMETRY_TIER}"`,
  },
  {
    file: "apps/desktop/src/app/DesktopStatePaths.ts",
    from: 'input.joinPath(input.homeDirectory, ".t3")',
    to: `input.joinPath(input.homeDirectory, "${BRAND.homeDirectoryName}")`,
  },
  {
    file: "apps/desktop/src/app/DesktopEnvironment.ts",
    from: 'isDevelopment ? "com.t3tools.t3code.dev" : "com.t3tools.t3code"',
    to: `isDevelopment ? "${bundleId}.dev" : "${bundleId}"`,
  },
  {
    file: "apps/desktop/src/app/DesktopEarlyElectronStartup.ts",
    from: 'isDevelopment ? "com.t3tools.T3Code.Development.desktop" : "com.t3tools.T3Code.desktop"',
    to: `isDevelopment ? "${bundleId}.Development.desktop" : "${bundleId}.desktop"`,
  },
  {
    file: "apps/desktop/src/electron/ElectronProtocol.ts",
    from: 'DESKTOP_PRODUCTION_SCHEME = "t3code"',
    to: `DESKTOP_PRODUCTION_SCHEME = "${slug}"`,
  },
  {
    file: "apps/desktop/src/electron/ElectronProtocol.ts",
    from: 'DESKTOP_DEVELOPMENT_SCHEME = "t3code-dev"',
    to: `DESKTOP_DEVELOPMENT_SCHEME = "${slug}-dev"`,
  },
  {
    file: "apps/desktop/src/app/DesktopUserData.ts",
    from: '{ current: "t3code-dev", legacy: "T3 Code (Dev)" }',
    to: `{ current: "${slug}-dev", legacy: "${name} (Dev)" }`,
  },
  {
    file: "apps/desktop/src/app/DesktopUserData.ts",
    from: '{ current: "t3code-v2", legacy: "T3 Code (Alpha)" }',
    to: `{ current: "${slug}", legacy: "${name} (Alpha)" }`,
  },
  {
    file: "apps/desktop/src/app/DesktopUserData.ts",
    from: 'path.join(input.appDataDirectory, "t3code", "Local State")',
    to: `path.join(input.appDataDirectory, "${slug}", "Local State")`,
  },
  {
    file: "apps/desktop/src/app/DesktopLegacyLocalStorage.ts",
    from: '["T3 Code (Alpha)", "t3code"]',
    to: "[]",
  },
  {
    file: "apps/desktop/src/compileCache.ts",
    from: '"t3code", "compile-cache"',
    to: `"${slug}", "compile-cache"`,
  },
  {
    file: "apps/desktop/src/app/DesktopStartupRecovery.ts",
    from: "https://github.com/pingdotgg/t3code/releases",
    to: `https://github.com/${BRAND.releaseRepository}/releases`,
  },
  {
    file: "packages/shared/src/codexAuthHandoff.ts",
    from: '`${development ? "t3code-dev" : "t3code"}://auth/codex`',
    to: `\`\${development ? "${slug}-dev" : "${slug}"}://auth/codex\``,
  },
  {
    file: "packages/shared/src/codexAuthHandoff.ts",
    from: '(development ? "t3code-dev:" : "t3code:")',
    to: `(development ? "${slug}-dev:" : "${slug}:")`,
  },
  {
    file: "apps/server/src/cloud/bootService.ts",
    from: 'BOOT_SERVICE_NAME = "t3code"',
    to: `BOOT_SERVICE_NAME = "${slug}"`,
  },
  {
    file: "apps/server/src/cloud/bootService.ts",
    from: 'BOOT_SERVICE_LAUNCHD_LABEL = "com.t3tools.t3code.service"',
    to: `BOOT_SERVICE_LAUNCHD_LABEL = "${bundleId}.service"`,
  },
];

const UPSTREAM_NAME = /T3(?:[ \u00a0-]|\\u00a0|\\xa0)Code/gu;

/** Renames the product in displayed text. Lowercase identifiers such as `t3-code` stay. */
export const rebrandText = (text: string): string =>
  text.replace(UPSTREAM_NAME, (match) => (match.includes("-") ? name.replaceAll(" ", "-") : name));

/** Rebrands every string inside plain data, such as an electron-builder config. */
export const rebrandValue = <T>(value: T): T => {
  const visit = (entry: unknown): unknown => {
    if (typeof entry === "string") return rebrandText(entry);
    if (Array.isArray(entry)) return entry.map(visit);
    if (
      entry !== null &&
      typeof entry === "object" &&
      Object.getPrototypeOf(entry) === Object.prototype
    )
      return Object.fromEntries(Object.entries(entry).map(([key, item]) => [key, visit(item)]));
    return entry;
  };
  return visit(value) as T;
};

export const applySeams = (file: string, source: string): string => {
  let result = source;
  for (const seam of SEAMS) {
    if (seam.file !== file) continue;
    if (result.split(seam.from).length !== 2) {
      throw new Error(
        `Koi seam no longer matches exactly once in ${file}: ${seam.from}\nUpdate packages/koi/src/seams.ts.`,
      );
    }
    result = result.replace(seam.from, () => seam.to);
  }
  return result;
};
