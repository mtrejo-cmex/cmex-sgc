# frontend/Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=""
ARG VITE_SGA_URL="http://192.168.3.35:8084/sga-canon/"
ENV VITE_API_URL=$VITE_API_URL \
    VITE_SGA_URL=$VITE_SGA_URL

RUN npm run build

# --- Etapa final (Nginx sin privilegios) ---
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

COPY nginx-frontend.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html/cmex-sgc

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]