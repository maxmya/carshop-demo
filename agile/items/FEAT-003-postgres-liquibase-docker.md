# FEAT-003: PostgreSQL Migration with Liquibase and Multi-Container Docker Architecture

## Overview
- **Feature ID**: FEAT-003
- **Title**: Production PostgreSQL Persistence, Liquibase Database Migration Pipeline, and Unified Docker Compose Orchestration
- **Status**: IN_PROGRESS
- **Branch**: `feature/FEAT-003-postgres-liquibase-docker`
- **Target Branch**: `dev`

## User Story
As an administrator, developer, or deployment engineer, I want the automotive e-commerce and workshop platform to utilize a real PostgreSQL database with automated Liquibase migrations and complete containerization (Backend Dockerfile, Frontend Dockerfile with Nginx, and `docker-compose.yml`), so that the entire production system can be provisioned with a single `docker compose up` command.

## Acceptance Criteria
1. PostgreSQL driver (`org.postgresql:postgresql`) and Liquibase core (`org.liquibase:liquibase-core`) configured in `backend/pom.xml`.
2. Liquibase master changelog and versioned changelogs created in `backend/src/main/resources/db/changelog/` covering all tables, foreign keys, sequences, indexes, and constraints (`users`, `categories`, `products`, `orders`, `order_items`, `vehicles`, `maintenance_service_types`, `maintenance_records`, `oil_change_records`, `reminder_notifications`).
3. Spring Boot configured for PostgreSQL with environment variable support (`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`), maintaining H2 in-memory test compatibility (`application-test.properties`).
4. Production-grade Dockerfile for Spring Boot backend.
5. Production-grade multi-stage Dockerfile for Angular frontend with Nginx reverse proxy.
6. Unified `docker-compose.yml` orchestrating PostgreSQL (with healthcheck), Backend, and Frontend.
7. Test suite maintaining strictly ≥70% coverage floor (Amendment 10) and passing all 6 CI/CD gates (Amendment 16).
