FROM node:22.23.0-bookworm-slim
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY patches ./patches
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
ENV NODE_ENV=production
EXPOSE 3000
# Schema migrations are deliberately not part of startup. This release has no
# schema changes; manually applied historical indexes require separate review.
CMD ["node", "dist/index.js"]
