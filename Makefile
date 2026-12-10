.PHONY: setup migrate seed reseed test test-backend test-frontend lint build dev-backend dev-frontend

setup:
	cd backend && bundle install && bin/rails db:prepare db:seed
	cd frontend && npm install

migrate:
	cd backend && bin/rails db:migrate

seed:
	cd backend && bin/rails db:seed

reseed:
	cd backend && bin/rails db:reseed

test-backend:
	cd backend && bundle exec rspec

test-frontend:
	cd frontend && npm test

test: test-backend test-frontend

lint:
	cd backend && bin/rubocop
	cd frontend && npm run lint

build:
	cd frontend && npm run build

dev-backend:
	cd backend && bin/rails server -p 3001

dev-frontend:
	cd frontend && NEXT_PUBLIC_API_URL=http://localhost:3001 npm run dev
