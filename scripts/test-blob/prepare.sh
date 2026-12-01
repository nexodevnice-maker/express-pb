#!/bin/bash
# prepare.sh <dest> <ref|WORKTREE> : copie le site, branche le faux magasin, build.
set -e
DEST=$1; REF=$2; S=$(cd "$(dirname "$0")" && pwd); REPO=$(cd "$S/../.." && pwd)
rm -rf "$DEST"; mkdir -p "$DEST"
if [ "$REF" = WORKTREE ]; then (cd $REPO && git ls-files -co --exclude-standard | grep -v '^node_modules/' | tar -cf - -T -) | tar -xf - -C "$DEST"
else (cd $REPO && git archive "$REF") | tar -xf - -C "$DEST"; fi
cp -al $REPO/node_modules "$DEST/node_modules"
cp "$S/blob-mock.mjs" "$DEST/"
python3 - "$DEST/next.config.ts" <<'PY'
import sys;p=sys.argv[1];s=open(p).read()
s=s.replace('turbopack: {','turbopack: {\n    resolveAlias: { "@vercel/blob": "./blob-mock.mjs" },',1)
open(p,'w').write(s)
PY
cd "$DEST" && BLOB_READ_WRITE_TOKEN=vercel_blob_rw_mocktoken RESEND_API_KEY=re_fake NEXT_PUBLIC_SITE_URL=http://localhost npx next build > build.log 2>&1 && echo "build ok $DEST" || (tail -30 build.log; exit 1)
