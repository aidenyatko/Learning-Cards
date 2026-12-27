FROM node:24.15.0-bookworm-slim@sha256:4e6b70dd6cbfc88c8157ba19aa3d9f9cce6ba4703576d55459e45efcbc9c5f5d AS deps
WORKDIR /smoke
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund

FROM reactnativecommunity/react-native-android@sha256:dede86a030441cf3ba7ca7a1642257efed7f68cfd8f9ff6078a75e95a5c11d15 AS android
COPY --from=deps /usr/local/bin/node /usr/local/bin/node
COPY --from=deps /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
COPY --from=deps /smoke /smoke
WORKDIR /smoke
COPY app.json index.js android.sh smoke.ts versions.cjs ./
ENV EXPO_OFFLINE=1 EXPO_NO_TELEMETRY=1 CI=1 NODE_ENV=production
CMD ["sh", "android.sh"]

FROM deps AS smoke
COPY check.sh smoke.ts versions.cjs ./
CMD ["sh", "check.sh"]
