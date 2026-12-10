**English** | [Português (Brasil)](application-architecture.pt-BR.md)

# Application Architecture

BarberFlow follows a modular monolithic architecture, with an Angular frontend, a Spring Boot REST API and a PostgreSQL database. Backend modules are organized by business domain, with responsibilities separated into application layers.

## High-Level Architecture

```mermaid
flowchart TD
    U[User] --> F[Angular SPA]
    F -->|REST API| B[Spring Security]
    B --> C[Controllers]
    C --> S[Services]
    S --> R[Repositories]
    R -->|JPA / Hibernate| DB[(PostgreSQL)]
    S -->|AWS SDK| S3[Amazon S3]
```

## Backend Architecture

| Module | Responsibility |
|---|---|
| admin | Business and user administration |
| appointment | Scheduling and availability |
| business | Business management |
| customer | Customer management |
| financial | Financial summaries |
| services | Service catalog |
| staff | Staff management and working hours |
| user | Authentication and user management |
| cloud | Amazon S3 integration |
| exceptions | Centralized exception handling |

The backend uses layered architecture, Repository and DTO patterns, dependency injection, Jakarta Bean Validation and centralized exception handling.

## Frontend Architecture

Angular Single Page Application organized into feature pages, reusable components, HTTP services and TypeScript interfaces.

Authentication guards and HTTP interceptors manage protected routes and communication with the backend. RxJS handles asynchronous operations.

## Authentication and Multi-Tenancy

- Stateless authentication using Spring Security and JWT.
- BCrypt password hashing and HttpOnly cookies.
- ADMIN and USER roles.
- Shared database with business-level data segregation.
- Tenant-scoped queries based on the authenticated user's business.

Authorization enforcement and tenant ownership validation require further improvements.

## Database Model

```mermaid
erDiagram
    BUSINESS ||--o{ USER : has
    BUSINESS ||--o{ STAFF : employs
    BUSINESS ||--o{ CUSTOMER : registers
    BUSINESS ||--o{ SERVICE : offers
    BUSINESS ||--o{ APPOINTMENT : manages
    BUSINESS ||--o{ BUSINESS_WORKING_HOURS : defines
    STAFF ||--o{ STAFF_WORKING_HOURS : has
    STAFF ||--o{ APPOINTMENT : performs
    CUSTOMER ||--o{ APPOINTMENT : schedules
    APPOINTMENT }o--o{ SERVICE : includes
```

PostgreSQL persistence is managed through Spring Data JPA and Hibernate, using UUID identifiers and relational constraints.

## Scheduling Engine

- Availability calculated from staff working hours and existing appointments.
- Time slots generated in 15-minute intervals.
- Automatic calculation of service duration and total price.
- Appointment overlap detection.
- Appointment status management.

## External Storage

Amazon S3 stores staff profile images. The backend manages uploads, deletion and temporary access through presigned URLs with a 15-minute expiration.

## Future Improvements

- Strengthen tenant isolation, authorization and CSRF protection.
- Improve concurrent appointment handling.
- Introduce versioned database migrations.
- Expand unit, integration and end-to-end test coverage.
- Update dependencies with known security advisories.
- Complete financial integration with the frontend.

[Back to README](../README.md)