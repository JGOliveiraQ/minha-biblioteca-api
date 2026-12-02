# Minha Biblioteca — API

API REST que dá suporte ao aplicativo **Minha Biblioteca**, um app de estante
pessoal de livros. Construída com **Node.js + Express + Mongoose (MongoDB)**,
oferece o CRUD completo da entidade **Livro**, além de busca, filtros e
estatísticas para os cards do aplicativo.

> Aplicativo mobile: **[minha-biblioteca-app](https://github.com/JGOliveiraQ/minha-biblioteca-app)**

---

## Sumário

- [Tecnologias](#tecnologias)
- [Funcionalidades](#funcionalidades)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Modelo de dados](#modelo-de-dados)
- [Endpoints](#endpoints)
- [Exemplos de uso](#exemplos-de-uso)
- [Tratamento de erros](#tratamento-de-erros)
- [Deploy](#deploy)

---

## Tecnologias

| Camada     | Tecnologia                          |
| ---------- | ----------------------------------- |
| Runtime    | Node.js 18+                         |
| Framework  | Express 4                           |
| Banco      | MongoDB + Mongoose 8                |
| Utilitários| dotenv, cors, morgan                |

## Funcionalidades

- CRUD completo de livros (criar, listar, buscar por id, atualizar e excluir).
- Validação de dados no Mongoose (campos obrigatórios, limites de tamanho,
  status permitido e avaliação de 0 a 5).
- Busca textual por título, autor ou gênero (`?search=`).
- Filtro por status de leitura (`?status=quero_ler|lendo|lido`).
- Ordenação (`?sort=recentes|antigos|titulo|avaliacao`).
- Endpoint de estatísticas para o dashboard do app (`/api/books/stats`).
- Respostas de erro padronizadas em JSON.
- CORS configurável, logs de requisição e encerramento gracioso do processo.
- Seed com livros de exemplo para demonstração.

## Estrutura do projeto

```
backend/
├── src/
│   ├── app.js                    # Configuração do Express (middlewares e rotas)
│   ├── server.js                 # Bootstrap: conexão com o banco + listen
│   ├── seed.js                   # Popula o banco com livros de exemplo
│   ├── config/
│   │   └── db.js                 # Conexão com o MongoDB
│   ├── controllers/
│   │   └── bookController.js     # Regras de negócio do CRUD
│   ├── middlewares/
│   │   └── errorHandler.js       # 404 e tratamento central de erros
│   ├── models/
│   │   └── Book.js               # Schema do Mongoose
│   ├── routes/
│   │   └── bookRoutes.js         # Rotas /api/books
│   └── utils/
│       ├── AppError.js           # Erro com status HTTP
│       └── asyncHandler.js       # Wrapper para controllers async
├── .env.example
└── package.json
```

## Como rodar

### Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou superior
- MongoDB local **ou** uma conta no [MongoDB Atlas](https://www.mongodb.com/atlas)
  (gratuito)

### 1. Clone o repositório e instale as dependências

```bash
git clone https://github.com/JGOliveiraQ/minha-biblioteca-api.git
cd minha-biblioteca-api
npm install
```

### 2. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

No Windows (PowerShell):

```powershell
Copy-Item .env.example .env
```

Abra o `.env` e ajuste a `MONGODB_URI`:

```env
PORT=3333
MONGODB_URI=mongodb://127.0.0.1:27017/minha-biblioteca
CORS_ORIGIN=*
NODE_ENV=development
```

> **Sem MongoDB instalado?** Crie um cluster gratuito no MongoDB Atlas, copie a
> string de conexão (`mongodb+srv://...`) e cole em `MONGODB_URI`. Lembre-se de
> liberar o acesso de rede (Network Access → `0.0.0.0/0` para testes).

### 3. (Opcional) Popule o banco com livros de exemplo

```bash
npm run seed
```

### 4. Inicie a API

```bash
npm run dev
```

A API estará disponível em **http://localhost:3333**.

Verifique se está tudo certo:

```bash
curl http://localhost:3333/api/health
# {"status":"ok","uptime":1.23}
```

### Scripts

| Comando         | Descrição                                          |
| --------------- | -------------------------------------------------- |
| `npm run dev`   | Sobe a API com `--watch` (reinicia ao salvar)       |
| `npm start`     | Sobe a API em modo normal                           |
| `npm run seed`  | Limpa a coleção e insere livros de exemplo          |

## Variáveis de ambiente

| Variável       | Obrigatória | Padrão     | Descrição                                            |
| -------------- | ----------- | ---------- | ---------------------------------------------------- |
| `PORT`         | não         | `3333`     | Porta HTTP da API                                    |
| `MONGODB_URI`  | **sim**     | —          | String de conexão do MongoDB (local ou Atlas)        |
| `CORS_ORIGIN`  | não         | `*`        | Origens permitidas, separadas por vírgula            |
| `NODE_ENV`     | não         | `development` | `production` desativa o log de requisições        |

## Modelo de dados

Coleção `books`:

| Campo       | Tipo   | Obrigatório | Regras                                        |
| ----------- | ------ | ----------- | --------------------------------------------- |
| `title`     | String | sim         | até 120 caracteres (após `trim`)              |
| `author`    | String | sim         | até 120 caracteres                            |
| `genre`     | String | não         | até 60 caracteres, padrão `"Não informado"`   |
| `year`      | Number | não         | entre 0 e 2100, padrão `null`                 |
| `status`    | String | não         | `quero_ler`, `lendo` ou `lido` (padrão `quero_ler`) |
| `rating`    | Number | não         | 0 a 5, padrão `0`                             |
| `notes`     | String | não         | até 1000 caracteres, padrão `""`              |
| `createdAt` | Date   | auto        | gerado pelo Mongoose                          |
| `updatedAt` | Date   | auto        | gerado pelo Mongoose                          |

As respostas usam `id` (string) no lugar de `_id`.

## Endpoints

Base: `http://localhost:3333`

| Método   | Rota                | Descrição                              |
| -------- | ------------------- | -------------------------------------- |
| `GET`    | `/`                 | Informações da API                     |
| `GET`    | `/api/health`       | Health check                           |
| `GET`    | `/api/books`        | Lista livros (aceita filtros)          |
| `GET`    | `/api/books/stats`  | Totais por status e média de avaliação |
| `GET`    | `/api/books/:id`    | Busca um livro por id                  |
| `POST`   | `/api/books`        | Cadastra um livro                      |
| `PUT`    | `/api/books/:id`    | Atualiza um livro                      |
| `DELETE` | `/api/books/:id`    | Exclui um livro                        |

### Query params de `GET /api/books`

| Parâmetro | Valores                                      | Padrão     |
| --------- | -------------------------------------------- | ---------- |
| `status`  | `quero_ler`, `lendo`, `lido`                 | todos      |
| `search`  | texto livre (título, autor ou gênero)        | —          |
| `sort`    | `recentes`, `antigos`, `titulo`, `avaliacao` | `recentes` |

## Exemplos de uso

### Criar um livro

```bash
curl -X POST http://localhost:3333/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "O Hobbit",
    "author": "J. R. R. Tolkien",
    "genre": "Fantasia",
    "year": 1937,
    "status": "lido",
    "rating": 5,
    "notes": "Uma aventura inesquecível."
  }'
```

Resposta `201 Created`:

```json
{
  "title": "O Hobbit",
  "author": "J. R. R. Tolkien",
  "genre": "Fantasia",
  "year": 1937,
  "status": "lido",
  "rating": 5,
  "notes": "Uma aventura inesquecível.",
  "createdAt": "2026-12-01T18:00:00.000Z",
  "updatedAt": "2026-12-01T18:00:00.000Z",
  "id": "674b2f1c9a1e4a0012ab34cd"
}
```

### Listar com busca e filtro

```bash
curl "http://localhost:3333/api/books?status=lido&search=tolkien&sort=avaliacao"
```

### Atualizar

```bash
curl -X PUT http://localhost:3333/api/books/674b2f1c9a1e4a0012ab34cd \
  -H "Content-Type: application/json" \
  -d '{ "status": "lendo", "rating": 4 }'
```

### Excluir

```bash
curl -X DELETE http://localhost:3333/api/books/674b2f1c9a1e4a0012ab34cd
# 204 No Content
```

## Tratamento de erros

Todos os erros seguem o formato:

```json
{
  "error": true,
  "message": "Dados inválidos.",
  "details": [{ "field": "title", "message": "O título é obrigatório." }]
}
```

| Status | Situação                                            |
| ------ | --------------------------------------------------- |
| `400`  | Dados inválidos, id malformado ou filtro inválido   |
| `404`  | Livro ou rota não encontrada                        |
| `500`  | Erro inesperado no servidor                         |

## Deploy

Sugestão de deploy gratuito:

1. Crie um cluster no **MongoDB Atlas** e libere o acesso de rede.
2. Publique esta API no **Render** (Web Service):
   - Build command: `npm install`
   - Start command: `npm start`
   - Variáveis: `MONGODB_URI`, `CORS_ORIGIN=*`, `NODE_ENV=production`
3. No app, aponte `EXPO_PUBLIC_API_URL` para a URL pública da API.

---

Desenvolvido por **João Guilherme Oliveira Queiroz de Moura** para a
Atividade Individual 06 — App Fullstack.
