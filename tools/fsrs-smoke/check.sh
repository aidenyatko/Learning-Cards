set -eu
node versions.cjs
node_modules/.bin/esbuild smoke.ts --bundle --platform=browser --target=es2019 --outfile=/tmp/smoke.js
node /tmp/smoke.js
node_modules/hermes-compiler/hermesc/linux64-bin/hermesc -O -emit-binary -out /tmp/smoke.hbc /tmp/smoke.js
test -s /tmp/smoke.hbc
echo 'Hermes bytecode compiled (no native execution)'
