// oxlint-disable effecttsgo/node-builtin-import -- Build-time tooling outside the Effect runtime.
import * as NodeFS from "node:fs";
import * as NodeModule from "node:module";
import * as NodePath from "node:path";

import { WINDOWS_ICON_SIZES, encodePngIco } from "../../../scripts/lib/icon-export.ts";

const root = NodePath.resolve(import.meta.dirname, "../../..");
const assets = NodePath.join(root, "packages/koi/assets");
const webPublic = NodePath.join(root, "apps/web/public");
// sharp is a dependency of upstream's scripts package.
const sharp = NodeModule.createRequire(NodePath.join(root, "scripts/package.json"))("sharp");

/** A koi seen from above, drawn in a 1024 box. */
const KOI = `
  <g transform="rotate(38 512 512)">
    <path d="M424 420C330 420 268 478 262 560C330 556 392 530 440 492Z" fill="#f3c9bd"/>
    <path d="M600 420C694 420 756 478 762 560C694 556 632 530 584 492Z" fill="#f3c9bd"/>
    <path d="M500 700C450 770 380 812 366 912C440 900 500 860 526 800C560 856 622 886 694 884C668 800 590 770 548 700Z" fill="#f3c9bd"/>
    <clipPath id="body"><path d="M512 128C592 128 640 220 640 352C640 520 590 660 536 800C526 812 512 812 502 800C436 660 384 520 384 352C384 220 432 128 512 128Z"/></clipPath>
    <g clip-path="url(#body)">
      <rect width="1024" height="1024" fill="#fff8f2"/>
      <path d="M420 190C470 130 580 140 604 214C620 290 560 330 500 322C430 314 392 250 420 190Z" fill="#e8402a"/>
      <path d="M660 400C560 384 480 420 470 486C462 556 560 590 660 560Z" fill="#e8402a"/>
      <path d="M380 590C460 590 540 630 548 690C550 730 480 740 400 720Z" fill="#e8402a"/>
    </g>
    <circle cx="424" cy="252" r="17" fill="#10242c"/>
    <circle cx="600" cy="252" r="17" fill="#10242c"/>
  </g>`;

/** `inset` is the transparent margin macOS expects; `zoom` keeps the fish legible at small sizes. */
const svg = (inset: number, radius: number, zoom = 0.92) => {
  const size = 1024 - inset * 2;
  const scale = (size / 1024) * zoom;
  const offset = 512 - 512 * scale;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect x="${inset}" y="${inset}" width="${size}" height="${size}" rx="${radius}" fill="#12333d"/><g transform="translate(${offset} ${offset}) scale(${scale})">${KOI}</g></svg>`,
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
const small = svg(0, 224, 1.15);
const web = {
  "favicon.ico": await ico(small, [16, 32, 48]),
  "favicon-16x16.png": await png(small, 16),
  "favicon-32x32.png": await png(small, 32),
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
