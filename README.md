**English** | [Português (Brasil)](README.pt-BR.md)

# Barber SaaS

A full-stack web application for barbershop management, designed to centralize appointments, customers, professionals, services and business operations.

Built with Java, Spring Boot, Angular and PostgreSQL, featuring a modular backend architecture and cloud infrastructure deployed on AWS.

> **Deployment status:** The application was successfully deployed on AWS. The cloud environment has been decommissioned to avoid ongoing infrastructure costs. A video demonstration, screenshots and technical documentation are available below.

## Documentation and Screenshots

- [Application Demo (Video)](https://youtu.be/7p-MH5z582U)
- [Application Architecture](docs/diagrams/application-architecture.md)
- [AWS Infrastructure](docs/diagrams/aws-infrastructure.md)
- [Application Screenshots](docs/screenshots/application/)
- [AWS Deployment Screenshots](docs/screenshots/aws/)

## Features

- Appointment scheduling and availability management.
- Appointment conflict detection and status management.
- Customer and staff management.
- Service catalog with pricing and duration.
- Business and individual staff working hours.
- Financial summaries through backend endpoints.
- Staff profile image storage using Amazon S3.
- JWT-based authentication.

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java 25, Spring Boot 3.5.14, Spring Security, Spring Data JPA, Hibernate, Maven |
| Frontend | Angular 21, TypeScript, RxJS, SCSS, Vitest |
| Database | PostgreSQL |
| Infrastructure | AWS EC2, RDS, S3, CloudFront, VPC, Docker, Docker Compose, Linux |

## Technical Highlights

- **Modular architecture:** backend organized by business domains, separating controllers, business logic, persistence and DTOs.
- **Scheduling engine:** dynamic availability calculation in 15-minute intervals, considering service duration, staff working hours and existing appointments.
- **Authentication:** stateless JWT authentication, HttpOnly cookies and BCrypt password hashing.
- **Data persistence:** relational data model using PostgreSQL, UUID identifiers and business-scoped queries.
- **Cloud storage:** private image storage with time-limited presigned URLs.
- **Containerization:** multi-stage Docker build with a non-root runtime user.

## AWS Infrastructure

The application was deployed on AWS using a custom network architecture.

- **EC2:** containerized Spring Boot backend managed with Docker Compose.
- **RDS:** PostgreSQL database hosted in a private subnet.
- **S3:** private buckets for frontend assets and staff images.
- **CloudFront:** HTTPS, Origin Access Control, VPC Origins and request routing through CloudFront Functions.
- **VPC:** public and private subnets across two Availability Zones.
- **Security Groups:** restricted network access to the backend and database.

## Running Locally

### Prerequisites

Java 25, Node.js compatible with Angular 21, npm, PostgreSQL and AWS S3 credentials. Docker and Docker Compose are optional.

### Environment Variables

Configure the following variables before starting the backend:

```
DB_URL
DB_USER
DB_PASSWORD
JWT_SECRET
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_REGION
AWS_S3_BUCKET_NAME
```

Credentials must not be committed to version control.

### Backend

Using Maven Wrapper on Windows:

```bash
cd backend
./mvnw.cmd spring-boot:run
```

Alternatively, configure a `.env` file inside the backend directory and run:

```bash
docker compose up --build
```

### Frontend

```bash
cd frontend
npm ci
npm start
```

- Frontend: `http://localhost:4200`
- Backend: `http://localhost:8080`

The Angular development proxy forwards API requests to the backend. An existing PostgreSQL database and appropriate user and business records are required to access authenticated features.

## Future Improvements

- Strengthen tenant isolation, authorization and production authentication settings.
- Update dependencies with known security advisories.
- Implement database migrations and expand automated test coverage.
- Improve concurrent appointment conflict prevention.
- Integrate financial endpoints into the frontend.
- Implement public appointment booking.

## Author

**Matheus Luiz Roza Rodrigues**

Computer Science student and software developer.

[GitHub](https://github.com/Math-l7)