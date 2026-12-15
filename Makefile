.PHONY: up down dev build test
up:
	docker compose up --build -d
down:
	docker compose down
dev:
	cd frontend && npm run dev
build:
	cd frontend && npm run build
test:
	cd frontend && npm test
