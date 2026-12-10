**English** | [Português (Brasil)](aws-infrastructure.pt-BR.md)

# AWS Infrastructure

BarberFlow was deployed on AWS using a containerized backend, a managed PostgreSQL database, private object storage and a custom network architecture.

## Architecture

```mermaid
flowchart TD
    U[Browser] -->|HTTPS| CF[CloudFront]
    CF -->|Static assets / OAC| S3[Angular - S3]
    CF -->|API / VPC Origin| EC2
    subgraph VPC["VPC - 10.0.0.0/16"]
        subgraph Public["Public Subnet"]
            EC2[EC2 - Docker / Spring Boot]
        end
        subgraph Private["Private Subnet"]
            RDS[(RDS PostgreSQL)]
        end
        EC2 -->|TCP 5432 / TLS| RDS
    end
    EC2 -->|AWS SDK| IMG[S3 - Image Storage]
```

## AWS Services

| Service | Implementation |
|---|---|
| VPC | Four subnets across two Availability Zones |
| EC2 | t3.micro, Amazon Linux 2023, Docker Compose |
| EBS | 8 GiB gp3 |
| RDS | PostgreSQL 18.3, db.t3.micro, 20 GiB |
| S3 | Separate buckets for frontend and images |
| CloudFront | HTTPS, OAC, VPC Origin and request rewriting |
| IAM | AWS service-linked roles |

## Networking and Security

- Custom VPC with public and private subnets, route tables and an Internet Gateway.
- Backend port 8080 restricted to the CloudFront VPC Origins Security Group.
- SSH access restricted to the administrator's IP address.
- Private RDS instance accessible only through the backend Security Group.
- Encrypted RDS and S3 storage.
- Public access blocked on both S3 buckets.
- Sensitive application configuration managed through environment variables.

## CloudFront Configuration

A single distribution serves the Angular frontend and routes `/api/*` requests to the Spring Boot backend through a VPC Origin.

Two CloudFront Functions handle SPA navigation and API URI rewriting. API caching is disabled, while static frontend assets are cached.

## Deployment

- Backend: SSH, SCP, Docker multi-stage build and Docker Compose on EC2.
- Frontend: Angular production build uploaded to S3 and distributed through CloudFront.
- Database: Amazon RDS with TLS-enabled JDBC connectivity.

## Future Improvements

- EC2 IAM Role instead of static AWS credentials.
- EBS encryption and stronger TLS configuration.
- Infrastructure as Code with Terraform.
- Automated CI/CD pipeline.
- Multi-AZ database and redundant backend instances.

This infrastructure was implemented as a portfolio deployment, prioritizing practical cloud experience and cost efficiency over high availability.

[Back to README](../README.md)