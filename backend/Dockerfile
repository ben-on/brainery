FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /api ./cmd/api
FROM alpine:3.23
RUN adduser -D -u 10001 brainery
WORKDIR /app
COPY --from=build /api /app/api
COPY migrations ./migrations
USER brainery
EXPOSE 8080
CMD ["./api"]
