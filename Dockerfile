
# ===== Stage 1: build =====
FROM node:18-alpine AS build
WORKDIR /app
 
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
 
COPY . .
RUN npm run build
 
# ===== Stage 2: nginx =====
FROM nginx:alpine
 
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
 
# Скрипт который подставляет переменные окружения при старте контейнера
COPY env.sh /docker-entrypoint.d/env.sh
RUN chmod +x /docker-entrypoint.d/env.sh
 
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
 