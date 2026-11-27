#!/usr/bin/env bash
set -ex

VERSION=$(cat package.json | jq .version -r)
gh release create "${VERSION}" -F "release-notes/${VERSION}.md" -t "${VERSION}" dist/reddit-latex.user.js
