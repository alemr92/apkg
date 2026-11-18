FROM python:3.12-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev && \
    rm -rf /var/lib/apt/lists/*

COPY . /app/apkg

WORKDIR /app/apkg
RUN pip install --no-cache-dir -e ".[server]" psycopg2-binary

ENV HOST=0.0.0.0
ENV PORT=4200
ENV APKG_HOME=/data/apkg

EXPOSE 4200

CMD ["sh", "-c", "python -m apkg.server --host $HOST --port $PORT"]
