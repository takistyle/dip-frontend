# ===== Stage 1: build =====
FROM node:18-alpine AS build
WORKDIR /app
 
# Принимаем URL бэкенда как аргумент сборки
ARG REACT_APP_PORTAL_API_URL
ENV REACT_APP_PORTAL_API_URL=$REACT_APP_PORTAL_API_URL
 
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
 
COPY . .
RUN npm run build
 
# ===== Stage 2: nginx =====
FROM nginx:alpine
 
# Копируем собранный фронт
COPY --from=build /app/build /usr/share/nginx/html
 
# Копируем nginx конфиг (поддержка React Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf
 
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
 