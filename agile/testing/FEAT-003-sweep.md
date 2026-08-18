# Regression Sweep & Quality Gate Checklist - FEAT-003

## 6 Ordered Pipeline Gates (Amendment 16)
- [ ] Gate 1: License & Header verification.
- [ ] Gate 2: Code Quality & Architecture (SOLID, DRY, zero unwanted demo artifacts).
- [ ] Gate 3: Test Coverage Floor (Backend ≥ 70%, Frontend all passing).
- [ ] Gate 4: Security & Environment Hardening (Dynamic credentials, BCrypt hashing, JWT).
- [ ] Gate 5: Build verification (Backend JAR & Angular production bundle).
- [ ] Gate 6: Release & Container orchestration verification (`docker compose config`).
