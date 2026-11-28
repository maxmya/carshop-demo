# Carshop: notes for coding agents

Carshop is an auto-parts shop and workshop system.

- `backend/`: Java 21, Spring Boot 3, PostgreSQL, Liquibase. Build and test with `mvn -B verify`.
- `frontend/`: Angular 22, TypeScript, RTL Arabic-first UI. Build with `npm ci && npm run build`.
- `docker-compose.yml` runs Postgres, the API and the web app together.

Rules:

1. Every schema change is a new Liquibase changeset in `backend/src/main/resources/db/changelog/changes`. Never edit an old one.
2. Controllers return `ApiResponse<T>`. Admin routes use `@PreAuthorize("hasRole('ADMIN')")`.
3. New service code comes with a unit test under `backend/src/test`.
4. Keep Arabic text in the frontend in the component templates, not in the backend.
5. Commit messages follow Conventional Commits: `feat(api): ...`, `fix(ui): ...`.
