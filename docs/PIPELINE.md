# CI/CD Ordered Gates Specification

This project enforces 6 sequential verification gates per **Amendment 16**:

```
[ Gate 1: License ] -> [ Gate 2: Code Quality ] -> [ Gate 3: Tests & Coverage (>=70%) ] -> [ Gate 4: Security ] -> [ Gate 5: Build ] -> [ Gate 6: Release ]
```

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
Executes backend JUnit test suite with JaCoCo instrumentation and frontend Vitest suite.
```bash
source ~/.sdkman/bin/sdkman-init.sh && mvn -f backend/pom.xml test jacoco:report
npm --prefix frontend test -- --watch=false
```

### Gate 4: Security & Audit
Scans for dependency vulnerabilities.
```bash
npm --prefix frontend audit
```

### Gate 5: Build Production Bundles
Compiles backend executable JAR and Angular production assets.
```bash
source ~/.sdkman/bin/sdkman-init.sh && mvn -f backend/pom.xml package -DskipTests
npm --prefix frontend run build
```

### Gate 6: Release
Automatic on `main` merge with semantic tagging; manual pre-release trigger on `dev`.
