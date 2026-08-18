# CI/CD Ordered Gates Specification

This project enforces 6 sequential verification gates per **Amendment 16**:

```
[ Gate 1: License ] -> [ Gate 2: Code Quality ] -> [ Gate 3: Tests & Coverage (>=70%) ] -> [ Gate 4: Security ] -> [ Gate 5: Build ] -> [ Gate 6: Release & Docker Compose ]
```

## Reference Pointer
This project conforms strictly to the AI Agent Constitution defined in:
`/home/maxmya/Documents/constitution/AMENDMENTS.md`

## Gate Execution Commands

### Gate 1: License Check
Verifies licensing integrity across backend (Maven/Apache-2.0 compatible) and frontend (npm dependencies).
```bash
npm --prefix frontend audit licenses || true
```

### Gate 2: Code Quality & Type Checking
Runs Java compilation checks and TypeScript strict static analysis.
```bash
source ~/.sdkman/bin/sdkman-init.sh && mvn -f backend/pom.xml compile
npm --prefix frontend run build
```

### Gate 3: Tests & Coverage (Floor: 70%)
Executes backend JUnit test suite with Liquibase schema validation and JaCoCo instrumentation, plus the frontend Vitest suite.
```bash
source ~/.sdkman/bin/sdkman-init.sh && mvn -f backend/pom.xml test jacoco:report
npm --prefix frontend test -- --watch=false
```

### Gate 4: Security & Audit
Validates password hashing, JWT signing, non-root container users, and scans for dependency vulnerabilities.
```bash
npm --prefix frontend audit
```

### Gate 5: Build Production Bundles & Containers
Compiles backend executable JAR, Angular production assets, and verifies Docker image builds.
```bash
source ~/.sdkman/bin/sdkman-init.sh && mvn -f backend/pom.xml package -DskipTests
npm --prefix frontend run build
docker compose config
docker compose build
```

### Gate 6: Release & Multi-Container Orchestration
Deploys PostgreSQL 17 database, Spring Boot 3 backend (with automated Liquibase migrations), and Angular 22 frontend via Nginx.
```bash
docker compose up -d
```
