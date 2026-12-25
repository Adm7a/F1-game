FROM node:26-alpine
# The date keys the build cache so this layer installs today's OS fixes; AppJet keeps it current on deploy.
RUN echo "os-refresh 2026-12-25" && apk upgrade --no-cache
WORKDIR /app
COPY package.json ./
COPY index.html ./
COPY css ./css
COPY js ./js
COPY vendor ./vendor
COPY legacy ./legacy
COPY scripts/serve.mjs ./scripts/serve.mjs
ENV NODE_ENV=production
ENV PORT=3000
ENV HOME=/home/appjet
EXPOSE 3000
RUN mkdir -p /app /home/appjet && chown -R 10001:10001 /app /home/appjet
USER 10001:10001
CMD ["node","scripts/serve.mjs"]
