FROM nginx:1.18.0
COPY dist /usr/share/nginx/dist
COPY nginx.conf /etc/nginx/nginx.conf