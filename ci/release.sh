#!/usr/bin/env bash
set -ex

VERSION=$(cat package.json | jq .version -r)
gh release create "${VERSION}" \
  --target "${GITHUB_SHA}" \
  --latest \
  -F "release-notes/${VERSION}.md" \
  -t "${VERSION}" \
  dist/reddit-latex.user.js dist/reddit-latex.meta.js
