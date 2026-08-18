# Automated Testing Strategy - FEAT-003

## Test Execution Scope
1. **Backend Unit & Integration Tests**:
   - `mvn clean test jacoco:report`
   - Target Coverage Floor: strictly ≥ 70% instruction coverage (Amendment 10).
2. **Frontend Unit Tests**:
   - `npm test -- --watch=false`
3. **Containerization & Dockerfile Linting**:
   - `docker compose config`
   - Multi-stage image build checks.
