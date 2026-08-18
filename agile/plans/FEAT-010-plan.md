# Implementation Plan: FEAT-010

## Sub-tasks
1. Enhance `docker-compose.yml` to parameterize all ports, credentials, and configuration from `.env`.
2. Author `init.sh` as a production-grade Bash CLI script:
   - Interactive prompt engine with validation and default fallback.
   - CLI flags parser for automated/headless execution (`--help`, `--non-interactive`, `--business-name`, etc.).
   - `.env` generation with secure random JWT secret generator.
   - Safe placeholder replacements for business titles, phone numbers, and addresses.
   - Pre-flight checks (Docker daemon, ports).
   - Container orchestration (`docker compose up -d --build`).
   - Health check polling loop with timeout.
   - Admin bootstrap auto-trigger via curl.
   - Formatted ASCII summary table.
3. Make `init.sh` executable (`chmod +x init.sh`).
4. Test script in non-interactive mode.
5. Document usage in `README.md`.
6. Merge into `dev` and `main`, push to GitHub.
