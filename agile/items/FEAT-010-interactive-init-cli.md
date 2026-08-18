# FEAT-010: Interactive CLI Initialization and Production Docker Runner

## Metadata
- **ID**: FEAT-010
- **Branch**: `feature/FEAT-010-interactive-init-cli`
- **Status**: IN_PROGRESS

## Objective
Provide an interactive CLI script (`init.sh`) that interactively prompts for required business settings (business name, address, support phone, WhatsApp, admin credentials, ports), generates a production-ready environment configuration, runs Docker Compose in production mode, verifies container health, and automatically bootstraps the admin user.

## Acceptance Criteria
- [x] Interactive CLI prompts with sensible defaults for business name, contact info, admin credentials, and ports.
- [x] Supports command-line argument flags and non-interactive mode (`-y` / `--non-interactive`).
- [x] Generates `.env` and updates business metadata across the application.
- [x] Builds and launches Docker Compose stack with health verification.
- [x] Automatically bootstraps the initial admin account via the REST API.
- [x] Clean, professional output without emojis.
