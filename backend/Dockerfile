# Build Stage
FROM golang:1.22-alpine AS builder

WORKDIR /app

# Copy dependency manifests and download modules
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Build the static binary
RUN CGO_ENABLED=0 GOOS=linux go build -o main .

# Run Stage
FROM alpine:latest

WORKDIR /app

# Install ca-certificates and timezone data
RUN apk --no-cache add ca-certificates tzdata

# Copy built binary from builder
COPY --from=builder /app/main .

# Copy CSV seed files
COPY --from=builder /app/seed_csv ./seed_csv

# Expose port
EXPOSE 8080

# Run the backend service
CMD ["./main"]
