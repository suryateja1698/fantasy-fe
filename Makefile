.PHONY: build start dev install

# Install dependencies
install:
	pnpm install

# Run the development server
dev:
	pnpm run dev

# Build the application for production
build:
	pnpm run build

# Start the production server (requires 'make build' first)
start: build
	pnpm run start
