FROM node:24.15.0-bookworm-slim@sha256:4e6b70dd6cbfc88c8157ba19aa3d9f9cce6ba4703576d55459e45efcbc9c5f5d AS deps
WORKDIR /workspace
COPY package.json package-lock.json ./
COPY apps/mobile/package.json apps/mobile/
COPY packages/categories/package.json packages/categories/
COPY packages/storage/package.json packages/storage/
RUN npm ci --ignore-scripts --no-audit --no-fund

FROM deps AS checked
COPY packages/categories/ packages/categories/
COPY packages/storage/ packages/storage/
COPY apps/mobile/ apps/mobile/
WORKDIR /workspace/apps/mobile
RUN --network=none node bundle-migrations.cjs && ../../node_modules/.bin/tsc -p tsconfig.json && node --test tests/*.test.cjs

FROM reactnativecommunity/react-native-android@sha256:dede86a030441cf3ba7ca7a1642257efed7f68cfd8f9ff6078a75e95a5c11d15
COPY --from=deps /usr/local/bin/node /usr/local/bin/node
COPY --from=deps /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
COPY --from=deps /workspace/node_modules /workspace/node_modules
COPY --from=checked /workspace/packages /workspace/packages
COPY --from=checked /workspace/apps /workspace/apps
COPY package.json package-lock.json /workspace/
WORKDIR /workspace/apps/mobile
ENV EXPO_OFFLINE=1 EXPO_NO_TELEMETRY=1 CI=1 NODE_ENV=production
CMD ["sh", "build.sh"]
