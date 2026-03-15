FROM alpine:3.19

ARG PB_VERSION=0.23.5

RUN apk add --no-cache \
    unzip \
    ca-certificates

# Download PocketBase
ADD https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip /tmp/pb.zip
RUN unzip /tmp/pb.zip -d /pb/ && rm /tmp/pb.zip

# Copy static files and migrations
COPY pb_public/ /pb/pb_public/
COPY pb_migrations/ /pb/pb_migrations/

# Create data directory
RUN mkdir -p /pb/pb_data

# Port
EXPOSE 8080

CMD ["/pb/pocketbase", "serve", "--http", "0.0.0.0:8080"]
