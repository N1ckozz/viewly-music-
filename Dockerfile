# VIEWLY Music — source-based staging image. No zip extraction and no copied demo data.
FROM node:26-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core ca-certificates gosu python3 python3-boto3 \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json server.js mfa.js admin-core.js auth-mail.js billing-core.js sandbox-campaigns.js social-oauth.js creator-campaigns.js cpm-watchdog.js analytics-core.js workspace-core.js promotions-core.js growth-core.js film-export.js ecosystem-core.js clip-assistant.js campaign-privacy.js workspace-v19.js test-voucher.js ./
COPY public ./public
COPY tests ./tests
COPY scripts ./scripts
RUN node --check public/v10.js && node --check public/v11.js && node --check analytics-core.js && node --check workspace-core.js && node --check public/v13.js && node --check promotions-core.js && node --check public/v14.js && node --check growth-core.js && node --check public/v15.js && node --check public/v17-intro.js && node --check public/v17-film.js && node --check film-export.js && node --check ecosystem-core.js && node --check public/v18.js && node --check clip-assistant.js && node --check campaign-privacy.js && node --check public/v18-interaction.js && node --check workspace-v19.js && node --check public/v19.js && node --check test-voucher.js
RUN node --test --test-concurrency=2 tests/*.test.js && python3 scripts/backup.py self-test
RUN mkdir -p /app/data /app/uploads && chown -R node:node /app && chmod 755 /app/scripts/entrypoint.sh
USER root
ENV NODE_ENV=production PORT=4179 VIEWLY_DATA_DIR=/app/data VIEWLY_UPLOAD_DIR=/app/uploads
EXPOSE 4179
HEALTHCHECK --interval=30s --timeout=6s --start-period=15s --retries=3 CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
ENTRYPOINT ["/app/scripts/entrypoint.sh"]
CMD ["node", "--disable-warning=ExperimentalWarning", "server.js"]
