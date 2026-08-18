# Implementation Plan - FEAT-003: PostgreSQL, Liquibase, and Docker Orchestration

## 1. Context & Architecture Review
- Migrate from temporary in-memory database configuration to enterprise PostgreSQL with structured database migrations managed via Liquibase.
- Maintain automated unit & integration test velocity using isolated test profile.
- Enable containerized one-command execution via `docker compose up --build`.

## 2. Work Breakdown
- **Task 1**: Update `backend/pom.xml` with `org.postgresql:postgresql` and `org.liquibase:liquibase-core`.
- **Task 2**: Author Liquibase database changelogs in `backend/src/main/resources/db/changelog/`:
  - `db.changelog-master.xml`
  - `changes/001-create-users-table.xml`
  - `changes/002-create-categories-table.xml`
  - `changes/003-create-products-table.xml`
  - `changes/004-create-orders-table.xml`
  - `changes/005-create-vehicles-table.xml`
  - `changes/006-create-maintenance-tables.xml`
  - `changes/007-create-reminders-table.xml`
- **Task 3**: Configure `application.properties` (PostgreSQL default with env vars) and `application-test.properties` (H2 in-memory for unit tests with Liquibase disabled in tests or run against H2).
- **Task 4**: Create `backend/Dockerfile` using multi-stage build.
- **Task 5**: Create `frontend/Dockerfile` and `frontend/nginx.conf` with SPA routing and API reverse proxy.
- **Task 6**: Create root `docker-compose.yml` defining `postgres`, `backend`, `frontend`, networks, and volumes.
- **Task 7**: Run full Maven tests (`mvn clean test jacoco:report`), Angular test suite, validate Docker Compose configuration, and verify build artifacts.
- **Task 8**: Update documentation in `docs/` and merge into `dev`.
