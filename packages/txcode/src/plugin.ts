// oxlint-disable effecttsgo/node-builtin-import -- Build-time tooling outside the Effect runtime.
import * as NodePath from "node:path";

import { SEAMS, applySeams, rebrandText } from "./seams.ts";

const repoRoot = NodePath.resolve(import.meta.dirname, "../../..");
const seamFiles = new Set(SEAMS.map((seam) => seam.file));

const repoPath = (id: string) =>
  NodePath.relative(repoRoot, id.split("?")[0]!).replaceAll("\\", "/");

/**
 * Rebrands a Vite or Rolldown bundle. Text is replaced in finished chunks, after GT has hashed the
 * English source, so translation keys still match.
 */
export const txcodeBrand = () => ({
  name: "txcode:brand",
  enforce: "pre" as const,
  // Seams match upstream's source text, so they run before other plugins compile it.
  transform: {
    order: "pre" as const,
    handler(code: string, id: string) {
      const file = repoPath(id);
      return seamFiles.has(file) ? { code: applySeams(file, code), map: null } : null;
    },
  },
  renderChunk(code: string) {
    const branded = rebrandText(code);
    return branded === code ? null : { code: branded, map: null };
  },
  transformIndexHtml: { order: "post" as const, handler: rebrandText },
});
