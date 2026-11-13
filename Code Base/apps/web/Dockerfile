# ==============================================================================
# AcuMed Frontend Web Service - Production Multi-Stage Dockerfile
# Stage 1: Build React 19 + TypeScript + Vite bundle
# Stage 2: Serve with Nginx Alpine + Reverse Proxy
# ==============================================================================

# Stage 1: Build Application
FROM node:22-alpine AS builder

WORKDIR /app

# Cache dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and configurations
COPY tsconfig*.json ./
COPY vite.config.ts postcss.config.js tailwind.config.js ./
COPY index.html ./
COPY public/ ./public
COPY src/ ./src

# Inject Supabase Environment Variables into Vite production bundle
ARG VITE_SUPABASE_URL=https://xrxbpstlxvupkymfpksm.supabase.co
ARG VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhyeGJwc3RseHZ1cGt5bWZwa3NtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI5OTQzMjMsImV4cCI6MjEwODU3MDMyM30.ULbj8SweltiCWRcfUePbzUIYaShAym5foLX7NIqcinY

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# Compile production bundle
RUN npm run build

# Stage 2: Nginx Web Server Runtime
FROM nginx:1.27-alpine AS runner

# Remove default nginx website
RUN rm -rf /usr/share/nginx/html/*

# Copy built artifacts from Stage 1
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration with API proxy and SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Healthcheck probe checking web server response
HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]

