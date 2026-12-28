FROM node:24.15.0-bookworm-slim@sha256:4e6b70dd6cbfc88c8157ba19aa3d9f9cce6ba4703576d55459e45efcbc9c5f5d
WORKDIR /lint
COPY tools/lint/package.json tools/lint/package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY tools/lint/biome.json ./
COPY apps/mobile/ apps/mobile/
COPY packages/ packages/
COPY tests/ tests/
COPY tools/fsrs-smoke/ tools/fsrs-smoke/
CMD ["npm", "run", "lint"]
