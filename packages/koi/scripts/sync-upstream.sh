#!/usr/bin/env bash
# Merges an upstream stable release into the current branch and verifies the fork.
# Usage: sync-upstream.sh [--merge-only] [vX.Y.Z]   (defaults to the newest stable tag)
set -euo pipefail
cd "$(dirname "$0")/../../.."

merge_only=false
if [[ "${1:-}" == "--merge-only" ]]; then
  merge_only=true
  shift
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Commit or stash your changes first." >&2
  exit 1
fi

git fetch --quiet --tags upstream
tag="${1:-$(git ls-remote --tags --refs upstream 'v*' | sed 's|.*refs/tags/||' |
  grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1)}"
git rev-parse --verify --quiet "refs/tags/$tag^{commit}" >/dev/null || {
  echo "Unknown upstream tag: $tag" >&2
  exit 1
}

if git merge-base --is-ancestor "$tag" HEAD; then
  echo "Already up to date with $tag."
  exit 0
fi

echo "Merging upstream $tag"
if ! git merge --no-ff -m "chore: merge upstream $tag" "$tag"; then
  echo "Resolve the conflicts, record the tag in packages/koi/UPSTREAM, commit, then run: pnpm --dir packages/koi run verify" >&2
  exit 1
fi

echo "$tag" > packages/koi/UPSTREAM
git add packages/koi/UPSTREAM
git commit --quiet --amend --no-edit
if $merge_only; then exit 0; fi

pnpm install --frozen-lockfile \
  --filter . --filter @t3tools/desktop... --filter t3... --filter @t3tools/web... \
  --filter @t3tools/scripts... --filter @t3tools/oxlint-plugin-t3code...
pnpm --dir packages/koi run verify
echo "Merged and verified $tag."
