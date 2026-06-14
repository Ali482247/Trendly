FROM node:22-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Enable pnpm via corepack, then install. pnpm v10+ refuses to install when any
# dependency build script is "ignored". @swc/core and esbuild ship native binaries
# via postinstall and MUST run, so pass --config.dangerouslyAllowAllBuilds=true to
# unblock the build inside the controlled CI image.
RUN corepack enable pnpm \
 && pnpm install --frozen-lockfile --config.dangerouslyAllowAllBuilds=true

COPY . .

# Set at build time for prod vs dev (e.g. https://api.trendly.uz or https://api.dev.trendly.uz)
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# 2. Call pnpm directly for the build step
RUN pnpm run build

EXPOSE 4173

# 3. Simplify the CMD array to use pnpm directly
CMD ["pnpm", "run", "preview", "--host", "0.0.0.0", "--port", "4173"]