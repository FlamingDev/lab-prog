# Sistema de Gestão de Restaurantes

Guia rápido para instalar as ferramentas necessárias e rodar o **backend** (Spring Boot) e o **frontend** (React + Vite) localmente.

## Ferramentas Necessárias

Antes de começar, instale:

2. **Java JDK 17** (ou superior) — para executar o backend 
3. **Node.js 18+** (já inclui o **npm**) — para executar o frontend 
4. **PostgreSQL 14+** — banco de dados relacional rodando na porta `5432` 
   - *Opcional:* **pgAdmin** (já vem no instalador do PostgreSQL) 

Para conferir se tudo está instalado no terminal:

```bash
java -version
node -v
npm -v
psql --version
```

---

## 1. Configurar o Banco de Dados

Crie um banco de dados vazio chamado `demo` no PostgreSQL (foi utilizado pgadmin para o desenvolvimento)

```sql
CREATE DATABASE demo;
```

> As tabelas são criadas automaticamente ao iniciar o backend (`schema.sql`).  
> Por padrão, `demo/src/main/resources/application.properties` usa usuário `postgres` e senha `root`;

---

## 2. Rodar o Backend

No terminal, entre na pasta `demo` e suba a API:

**Windows (PowerShell / CMD):**
```powershell
cd demo
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
cd demo
./mvnw spring-boot:run
```

- API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

---

## 3. Rodar o Frontend

Em outro terminal, entre na pasta `frontend`, instale os pacotes e inicie o servidor:

```bash
cd frontend
npm install
npm run dev
```

- Aplicação web: `http://localhost:5173`
- Depois crie o primeiro usuário de demonstração localmente e faça login. O JWT possui 1h de duração
