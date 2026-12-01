#!/bin/bash
# run.sh <dir> <port>
D=$1; P=$2; S=$(cd "$(dirname "$0")" && pwd)
TOKEN=$(BLOB_READ_WRITE_TOKEN=vercel_blob_rw_mocktoken node $S/seed.mjs $D/seed.json)
: > $D/ops.log
cd $D && BLOB_READ_WRITE_TOKEN=vercel_blob_rw_mocktoken RESEND_API_KEY=re_fake NEXT_PUBLIC_SITE_URL=http://localhost:$P BLOB_MOCK_SEED=$D/seed.json BLOB_MOCK_LOG=$D/ops.log npx next start -p $P > $D/server.log 2>&1 &
SRV=$!
for i in $(seq 1 60); do curl -s -o /dev/null http://localhost:$P/ && break; sleep 0.5; done
NODE_PATH=$(npm root -g) node $S/measure.js http://localhost:$P $D/ops.log "$TOKEN"
kill $SRV; wait $SRV 2>/dev/null
grep -i "error" $D/server.log | head -5
