FROM nginx/nginx-unprivileged:1.30.9-alpine-slim

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public/ /usr/share/nginx/html/

HEALTHCHECK CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
