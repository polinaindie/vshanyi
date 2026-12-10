#!/usr/bin/env bash
# GitHub Pages preview must stay out of search: robots.txt under /vshanyi/ is ignored by crawlers,
# so every HTML page gets <meta name="robots" content="noindex, nofollow">. Live site (vshanui.org) is not touched.
set -euo pipefail

DIR="${1:?usage: preview-noindex.sh <deployed site dir>}"

find "$DIR" -name '*.html' -not -path '*/.git/*' -print0 |
  xargs -0 perl -0pi -e '
    s{<meta name="robots" content="[^"]*"\s*/?>}{}g;
    s{<head>}{<head><meta name="robots" content="noindex, nofollow"/>};
  '

printf 'User-agent: *\nDisallow:\n' > "$DIR/robots.txt"
rm -f "$DIR/sitemap.xml"
