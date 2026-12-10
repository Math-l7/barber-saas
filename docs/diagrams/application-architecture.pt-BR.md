[English](application-architecture.md) | **Português (Brasil)**

# Arquitetura da Aplicação

O BarberFlow utiliza uma arquitetura de monólito modular, composta por um frontend Angular, uma API REST Spring Boot e um banco de dados PostgreSQL. O backend é organizado por domínios de negócio, com responsabilidades separadas em camadas.

## Visão Geral

```mermaid
flowchart TD
    U[Usuário] --> F[Angular SPA]
    F -->|API REST| B[Spring Security]
    B --> C[Controllers]
    C --> S[Services]
    S --> R[Repositories]
    R -->|JPA / Hibernate| DB[(PostgreSQL)]
    S -->|AWS SDK| S3[Amazon S3]
```

## Arquitetura do Backend

| Módulo | Responsabilidade |
|---|---|
| admin | Administração de empresas e usuários |
| appointment | Agendamentos e disponibilidade |
| business | Gestão de empresas |
| customer | Gestão de clientes |
| financial | Resumos financeiros |
| services | Catálogo de serviços |
| staff | Gestão de profissionais e horários |
| user | Autenticação e usuários |
| cloud | Integração com Amazon S3 |
| exceptions | Tratamento centralizado de exceções |

O backend utiliza arquitetura em camadas, padrões Repository e DTO, injeção de dependências, Jakarta Bean Validation e tratamento centralizado de exceções.

## Arquitetura do Frontend

Single Page Application desenvolvida em Angular, organizada em páginas, componentes reutilizáveis, serviços HTTP e interfaces TypeScript.

Utiliza guards de autenticação, interceptors HTTP e RxJS para operações assíncronas.

## Autenticação e Multi-Tenancy

- Autenticação stateless com Spring Security e JWT.
- Hash de senhas com BCrypt e cookies HttpOnly.
- Perfis ADMIN e USER.
- Banco de dados compartilhado entre empresas.
- Consultas delimitadas pela empresa do usuário autenticado.

A autorização e a validação de pertencimento dos recursos ainda requerem melhorias para garantir o isolamento consistente entre empresas.

## Modelo de Dados

```mermaid
erDiagram
    BUSINESS ||--o{ USER : possui
    BUSINESS ||--o{ STAFF : emprega
    BUSINESS ||--o{ CUSTOMER : cadastra
    BUSINESS ||--o{ SERVICE : oferece
    BUSINESS ||--o{ APPOINTMENT : gerencia
    BUSINESS ||--o{ BUSINESS_WORKING_HOURS : define
    STAFF ||--o{ STAFF_WORKING_HOURS : possui
    STAFF ||--o{ APPOINTMENT : realiza
    CUSTOMER ||--o{ APPOINTMENT : agenda
    APPOINTMENT }o--o{ SERVICE : inclui
```

Persistência gerenciada pelo Spring Data JPA e Hibernate, utilizando identificadores UUID e restrições relacionais.

## Motor de Agendamentos

- Cálculo de disponibilidade dos profissionais.
- Geração de horários em intervalos de 15 minutos.
- Cálculo automático da duração e do valor dos serviços.
- Detecção de conflitos entre agendamentos.
- Gerenciamento de status dos agendamentos.

## Armazenamento Externo

Integração com Amazon S3 para upload, exclusão e acesso temporário às imagens dos profissionais através de URLs pré-assinadas com validade de 15 minutos.

## Melhorias Futuras

- Reforçar o isolamento entre empresas, autorização e proteção CSRF.
- Melhorar o controle de agendamentos concorrentes.
- Implementar migrations versionadas.
- Ampliar a cobertura de testes automatizados.
- Atualizar dependências com vulnerabilidades conhecidas.
- Concluir a integração financeira com o frontend.

[Voltar ao README](../README.pt-BR.md)