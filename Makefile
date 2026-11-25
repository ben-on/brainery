.PHONY: up down test frontend backend setup
up:
	docker compose up --build -d
down:
	docker compose down
test:
	cd backend && go test ./...
	cd frontend && npm test && npm run build
frontend:
	cd frontend && npm run dev
backend:
	cd backend && go run ./cmd/api
setup:
	cd backend && go run ./cmd/api setup
