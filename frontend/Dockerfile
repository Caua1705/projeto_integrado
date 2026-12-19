# Etapa 1: gera os arquivos estáticos do frontend
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Endereço público da API, embutido no build pelo Vite
ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=$VITE_API_URL
# Telas com rota pronta no backend (ver src/utils/recursos.js)
ARG VITE_RECURSOS=
ENV VITE_RECURSOS=$VITE_RECURSOS
RUN npm run build

# Etapa 2: serve os arquivos com nginx
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
