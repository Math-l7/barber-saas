[English](README.md) | **Português (Brasil)**

# Barber SaaS

Aplicação web full-stack para gestão de barbearias, desenvolvida para centralizar agendamentos, clientes, profissionais, serviços e operações do estabelecimento.

Desenvolvida com Java, Spring Boot, Angular e PostgreSQL, utilizando arquitetura modular no backend e infraestrutura em nuvem implantada na AWS.

> **Status do deploy:** A aplicação foi implantada com sucesso na AWS. O ambiente em nuvem foi desativado para evitar custos recorrentes de infraestrutura. O vídeo demonstrativo, os screenshots e a documentação técnica estão disponíveis abaixo.

## Documentação e Screenshots

- [Demonstração da Aplicação (Vídeo)](https://youtu.be/7p-MH5z582U) 
- [Arquitetura da Aplicação](docs/diagrams/application-architecture.pt-BR.md)
- [Infraestrutura AWS](docs/diagrams/aws-infrastructure.pt-BR.md)
- [Screenshots da Aplicação](docs/screenshots/application/)
- [Evidências do Deploy na AWS](docs/screenshots/aws/)

## Funcionalidades

- Agendamento e cálculo de disponibilidade de horários.
- Detecção de conflitos e gerenciamento de status dos agendamentos.
- Gerenciamento de clientes e profissionais.
- Catálogo de serviços com preços e duração.
- Horários de funcionamento e horários individuais dos profissionais.
- Resumos financeiros disponibilizados pela API.
- Armazenamento de fotos dos profissionais no Amazon S3.
- Autenticação baseada em JWT.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Java 25, Spring Boot 3.5.14, Spring Security, Spring Data JPA, Hibernate, Maven |
| Frontend | Angular 21, TypeScript, RxJS, SCSS, Vitest |
| Banco de Dados | PostgreSQL |
| Infraestrutura | AWS EC2, RDS, S3, CloudFront, VPC, Docker, Docker Compose, Linux |

## Destaques Técnicos

- **Arquitetura de monólito modular:** backend organizado por domínios de negócio, com separação entre controllers, services, repositories e DTOs.
- **Motor de agendamentos:** cálculo dinâmico de disponibilidade em intervalos de 15 minutos, considerando duração dos serviços, horários dos profissionais e agendamentos existentes.
- **Autenticação:** JWT stateless, cookies HttpOnly e hash de senhas utilizando BCrypt.
- **Persistência:** modelo relacional com PostgreSQL, identificadores UUID e consultas com escopo por empresa.
- **Armazenamento em nuvem:** armazenamento privado de imagens com URLs pré-assinadas de validade limitada.
- **Containerização:** build Docker multi-stage com execução do container por usuário não root.

## Infraestrutura AWS

A aplicação foi implantada na AWS utilizando uma arquitetura de rede personalizada.

- **EC2:** backend Spring Boot containerizado e gerenciado com Docker Compose.
- **RDS:** banco PostgreSQL hospedado em uma subnet privada.
- **S3:** buckets privados para arquivos do frontend e imagens dos profissionais.
- **CloudFront:** HTTPS, Origin Access Control, VPC Origins e roteamento de requisições através de CloudFront Functions.
- **VPC:** subnets públicas e privadas distribuídas em duas zonas de disponibilidade.
- **Security Groups:** acesso de rede restrito ao backend e ao banco de dados.

## Executando Localmente

### Pré-requisitos

Java 25, Node.js compatível com Angular 21, npm, PostgreSQL, credenciais AWS e bucket S3. Docker e Docker Compose são opcionais.

### Variáveis de Ambiente

Configure as seguintes variáveis antes de iniciar o backend:

```text
DB_URL
DB_USER
DB_PASSWORD
JWT_SECRET
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_REGION
AWS_S3_BUCKET_NAME
```

As credenciais não devem ser adicionadas ao controle de versão.

### Backend

Utilizando o Maven Wrapper no Windows:

```powershell
cd backend
./mvnw.cmd spring-boot:run
```

Alternativamente, configure um arquivo `.env` dentro do diretório `backend` e execute:

```bash
docker compose up --build
```

### Frontend

Em outro terminal, a partir da raiz do repositório:

```bash
cd frontend
npm ci
npm start
```

- Frontend: `http://localhost:4200`
- Backend: `http://localhost:8080`

O proxy de desenvolvimento do Angular encaminha as requisições da API ao backend local. Para acessar as funcionalidades autenticadas, é necessário possuir um banco PostgreSQL configurado e registros de usuário e empresa.

## Melhorias Futuras

- Reforçar o isolamento entre empresas, a autorização e as configurações de autenticação em produção.
- Atualizar dependências com vulnerabilidades conhecidas.
- Implementar migrations e ampliar a cobertura de testes automatizados.
- Aprimorar o controle de concorrência nos agendamentos.
- Integrar os endpoints financeiros ao frontend.
- Implementar agendamento público para clientes.

## Autor

**Matheus Luiz Roza Rodrigues**

Estudante de Ciência da Computação e desenvolvedor de software.

[GitHub](https://github.com/Math-l7)