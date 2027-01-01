// oxlint-disable effecttsgo/node-builtin-import -- Build-time tooling outside the Effect runtime.
import * as NodeFS from "node:fs";
import * as NodeModule from "node:module";
import * as NodePath from "node:path";

import { WINDOWS_ICON_SIZES, encodePngIco } from "../../../scripts/lib/icon-export.ts";
import { WORDMARK_PATH } from "../src/brand.ts";

const root = NodePath.resolve(import.meta.dirname, "../../..");
const assets = NodePath.join(root, "packages/txcode/assets");
const webPublic = NodePath.join(root, "apps/web/public");
// sharp is a dependency of upstream's scripts package.
const sharp = NodeModule.createRequire(NodePath.join(root, "scripts/package.json"))("sharp");

/** `inset` is the transparent margin macOS expects around its icon shape. */
const svg = (inset: number, radius: number) => {
  const size = 1024 - inset * 2;
  const scale = (size * 0.56) / 94.3941;
  const x = 512 - (15.5309 + 94.3941 / 2) * scale;
  const y = 512 - 65 * scale;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect x="${inset}" y="${inset}" width="${size}" height="${size}" rx="${radius}" fill="#101418"/><path transform="translate(${x} ${y}) scale(${scale})" d="${WORDMARK_PATH}" fill="#fff"/></svg>`,
  );
};
const png = (source: Buffer, size: number): Promise<Buffer> =>
  sharp(source).resize(size, size).png().toBuffer();
const ico = async (source: Buffer, sizes: ReadonlyArray<number>) =>
  encodePngIco(
    await Promise.all(sizes.map(async (size) => ({ size, contents: await png(source, size) }))),
  );

const mac = svg(100, 185);
const rounded = svg(0, 224);
const square = svg(0, 0);
const web = {
  "favicon.ico": await ico(rounded, [16, 32, 48]),
  "favicon-16x16.png": await png(rounded, 16),
  "favicon-32x32.png": await png(rounded, 32),
  "apple-touch-icon.png": await png(square, 180),
  "icon-192x192.png": await png(rounded, 192),
  "icon-512x512.png": await png(rounded, 512),
};
const files = {
  ...web,
  "macos-1024.png": await png(mac, 1024),
  "universal-1024.png": await png(rounded, 1024),
  "windows.ico": await ico(rounded, WINDOWS_ICON_SIZES),
};
for (const [name, contents] of Object.entries(files))
  NodeFS.writeFileSync(NodePath.join(assets, name), contents);
for (const [name, contents] of Object.entries(web))
  NodeFS.writeFileSync(NodePath.join(webPublic, name), contents);
