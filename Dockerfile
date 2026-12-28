FROM node:24.15.0-bookworm-slim@sha256:4e6b70dd6cbfc88c8157ba19aa3d9f9cce6ba4703576d55459e45efcbc9c5f5d
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY packages/storage/package.json packages/storage/
COPY packages/categories/package.json packages/categories/
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY packages/tsconfig.json packages/
COPY packages/categories/src/ packages/categories/src/
COPY packages/storage/src/ packages/storage/src/
COPY packages/storage/migrations/ packages/storage/migrations/
COPY tests/ tests/
RUN --network=none npm run typecheck && node --test
CMD ["sh", "-ec", "npm ci --offline --ignore-scripts --no-audit --no-fund && npm ls --workspaces && npm run typecheck && node --test"]
