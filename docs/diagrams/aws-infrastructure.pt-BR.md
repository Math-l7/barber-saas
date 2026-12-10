[English](aws-infrastructure.md) | **Português (Brasil)**

# Infraestrutura AWS

O BarberFlow foi implantado na AWS utilizando um backend conteinerizado, banco de dados PostgreSQL gerenciado, armazenamento privado de objetos e uma arquitetura de rede personalizada.

## Arquitetura

```mermaid
flowchart TD
    U[Navegador] -->|HTTPS| CF[CloudFront]
    CF -->|Arquivos estáticos / OAC| S3[Angular - S3]
    CF -->|API / VPC Origin| EC2
    subgraph VPC["VPC - 10.0.0.0/16"]
        subgraph Public["Subnet Pública"]
            EC2[EC2 - Docker / Spring Boot]
        end
        subgraph Private["Subnet Privada"]
            RDS[(RDS PostgreSQL)]
        end
        EC2 -->|TCP 5432 / TLS| RDS
    end
    EC2 -->|AWS SDK| IMG[S3 - Armazenamento de Imagens]
```

## Serviços AWS

| Serviço | Implementação |
|---|---|
| VPC | Quatro subnets distribuídas em duas zonas de disponibilidade |
| EC2 | t3.micro, Amazon Linux 2023, Docker Compose |
| EBS | 8 GiB gp3 |
| RDS | PostgreSQL 18.3, db.t3.micro, 20 GiB |
| S3 | Buckets separados para frontend e imagens |
| CloudFront | HTTPS, OAC, VPC Origin e reescrita de requisições |
| IAM | Roles vinculadas aos serviços AWS |

## Redes e Segurança

- VPC personalizada com subnets públicas e privadas, tabelas de rotas e Internet Gateway.
- Porta 8080 do backend restrita ao Security Group do CloudFront VPC Origins.
- Acesso SSH restrito ao endereço IP do administrador.
- RDS privado, acessível pelo Security Group do backend.
- Criptografia de armazenamento no RDS e S3.
- Acesso público bloqueado nos dois buckets S3.
- Configurações sensíveis da aplicação gerenciadas por variáveis de ambiente.

## Configuração do CloudFront

Uma única distribuição disponibiliza o frontend Angular e direciona as requisições `/api/*` ao backend Spring Boot através de um VPC Origin.

Duas CloudFront Functions são utilizadas para navegação SPA e reescrita das URLs da API. O cache da API é desabilitado, enquanto os arquivos estáticos do frontend utilizam cache.

## Deploy

- **Backend:** SSH, SCP, build Docker multi-stage e Docker Compose na EC2.
- **Frontend:** build de produção Angular disponibilizado no S3 através do CloudFront.
- **Banco de dados:** Amazon RDS com conexão JDBC utilizando TLS.

## Melhorias Futuras

- Utilização de IAM Role na EC2 em substituição às credenciais estáticas da AWS.
- Criptografia do EBS e revisão das configurações de TLS.
- Infraestrutura como código com Terraform.
- Pipeline automatizado de CI/CD.
- Banco de dados Multi-AZ e instâncias redundantes do backend.

A infraestrutura foi implementada como um projeto de portfólio, priorizando experiência prática em Cloud Computing e eficiência de custos em vez de alta disponibilidade.

[Voltar ao README](../README.pt-BR.md)