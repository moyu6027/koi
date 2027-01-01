// oxlint-disable effecttsgo/node-builtin-import -- Build-time tooling outside the Effect runtime.
import * as NodeAssert from "node:assert/strict";
import * as NodeFS from "node:fs";
import * as NodePath from "node:path";
import * as NodeTest from "node:test";

import { DEFAULT_RUNTIME_MODE } from "../../contracts/src/providerPolicy.ts";
import { resolveTelemetryStatus } from "../../shared/src/otelEnvironment.ts";
import { CLI_RELEASES_PAGE_URL } from "../../shared/src/cliRelease.ts";
import { BRAND } from "../src/brand.ts";
import { SEAMS, applySeams, rebrandText } from "../src/seams.ts";

const root = NodePath.resolve(import.meta.dirname, "../../..");
const read = (file: string) => NodeFS.readFileSync(NodePath.join(root, file), "utf8");

NodeTest.test("every seam still matches upstream", () => {
  for (const file of new Set(SEAMS.map((seam) => seam.file))) {
    NodeAssert.doesNotMatch(applySeams(file, read(file)), /"com\.t3tools\.[tT]3[cC]ode/u);
  }
});

NodeTest.test("text is renamed but identifiers are not", () => {
  NodeAssert.equal(rebrandText("T3 Code, T3\\xa0Code"), `${BRAND.name}, ${BRAND.name}`);
  NodeAssert.equal(rebrandText("T3-Code-1.dmg"), `${BRAND.name.replaceAll(" ", "-")}-1.dmg`);
  NodeAssert.equal(rebrandText("t3-code t3code:key"), "t3-code t3code:key");
});

NodeTest.test("fork defaults survive merges", async () => {
  NodeAssert.equal(DEFAULT_RUNTIME_MODE, "auto-accept-edits");
  const settings = "packages/contracts/src/settings.ts";
  NodeAssert.match(applySeams(settings, read(settings)), /DEFAULT_TELEMETRY_TIER[^=]*= "off"/u);
  NodeAssert.ok(CLI_RELEASES_PAGE_URL.includes(BRAND.releaseRepository));
  await import("../src/telemetryOff.ts");
  const status = resolveTelemetryStatus({ env: process.env, configuredTier: "full" });
  NodeAssert.equal(status.effectiveTier, "off");
  NodeAssert.equal(status.lockedBy, "environment");
});

NodeTest.test("every bundle and entry point loads the fork", () => {
  for (const app of ["web", "server", "desktop"])
    NodeAssert.match(read(`apps/${app}/vite.config.ts`), /koiBrand\(\)/u);
  for (const entry of ["apps/server/src/bin.ts", "apps/desktop/src/main.ts"])
    NodeAssert.match(read(entry), /^import ".*\/koi\/src\/telemetryOff\.ts";/mu);
  NodeAssert.ok(read("apps/web/public/manifest.webmanifest").includes(`"name": "${BRAND.name}"`));
  NodeAssert.ok(read("apps/desktop/package.json").includes(`"productName": "${BRAND.name}"`));
});

NodeTest.test("the recorded upstream release is valid", () => {
  NodeAssert.match(read("packages/koi/UPSTREAM"), /^v\d+\.\d+\.\d+\n$/u);
});
