FROM node:24-alpine

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    BOLO_DATA=/app/data

WORKDIR /app

# The application serves its checked-in frontend bundle and uses Node built-ins.
COPY server.mjs ./server.mjs
COPY public ./public

RUN mkdir -p /app/data && chown -R node:node /app
USER node

EXPOSE 3000
VOLUME ["/app/data"]

CMD ["node", "server.mjs"]
