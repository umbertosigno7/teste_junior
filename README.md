# FUTMARKET ⚽

Uma aplicação Full Stack de e-commerce voltada para a comercialização de artigos esportivos, especialmente produtos relacionados ao futebol.

O FUTMARKET permite que usuários naveguem pelo catálogo, visualizem produtos, adicionem itens ao carrinho, realizem autenticação, acompanhem pedidos e simulem o processo de pagamento.

## 🎯 Objetivo

Projeto desenvolvido como parte de um desafio técnico para Desenvolvedor Full Stack Júnior, com o objetivo de demonstrar conhecimentos em desenvolvimento frontend e backend, integração entre aplicações, persistência de dados, autenticação e fluxo de pagamentos.

## 🚀 Funcionalidades

- Catálogo de produtos organizado por categorias.
- Visualização de detalhes dos produtos.
- Carrinho de compras com controle de quantidade.
- Validação de estoque disponível.
- Cadastro e autenticação de usuários.
- Gerenciamento de sessão.
- Finalização de pedidos.
- Simulação de pagamento via PIX.
- Simulação de aprovação e recusa de pagamentos.
- Histórico de pedidos do usuário.
- Feedback visual e tratamento de erros.

## 🛠️ Tecnologias utilizadas

### Frontend
- React
- TypeScript
- Vite
- CSS

### Backend
- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL

## 📁 Estrutura do projeto

```text
FUTMARKET/
├── backend/
│   ├── prisma/
│   ├── src/
│   ├── package.json
│   └── prisma.config.ts
│
├── public/
├── src/
├── package.json
├── index.html
└── README.md
```

## ⚙️ Pré-requisitos

Antes de executar o projeto, certifique-se de possuir:

- Node.js
- npm
- PostgreSQL
- Git

## 🔧 Instalação e execução

### 1. Clone o repositório

```bash
git clone https://github.com/umbertosigno7/teste_junior
cd teste_junior
```

### 2. Configure o backend

```bash
cd backend
npm install
```

Crie um arquivo `.env` dentro da pasta `backend`, utilizando o `.env.example` como referência.

Configure a conexão com o banco de dados PostgreSQL e as demais variáveis necessárias.

### 3. Configure o banco de dados

Execute as migrações:

```bash
npx prisma migrate dev
```

Cadastre os produtos de demonstração:

```bash
npx prisma db seed
```

### 4. Inicie o backend

```bash
npm run dev
```

### 5. Inicie o frontend

Em outro terminal, volte à pasta raiz do projeto:

```bash
cd ..
npm install
npm run dev
```

O Vite exibirá no terminal o endereço local para acessar a aplicação.

## 🔐 Variáveis de ambiente

As informações sensíveis devem permanecer em arquivos `.env`, que não devem ser enviados ao repositório.

Utilize um arquivo `.env.example` para documentar as variáveis necessárias.

Exemplo de configuração do backend:

```env
DATABASE_URL="postgresql://digital_store_user:SENHA@127.0.0.1:5432/digital_store?schema=public"
```

## 💳 Gateway de pagamento

**Gateway escolhido: Juntos Se Faz**

O projeto foi desenvolvido considerando o gateway Juntos Se Faz como referência para o fluxo de pagamento.

Nesta versão, o processo de pagamento é simulado localmente, permitindo demonstrar o fluxo de criação de pedidos, geração de informações de pagamento e simulação de aprovação ou recusa de transações.

**Importante:** não existe comunicação efetiva com a API do gateway nesta versão. Nenhuma transação financeira real é realizada.

## 🤖 Utilização de inteligência artificial

Durante o desenvolvimento, foi utilizada a ferramenta ChatGPT (OpenAI) como apoio técnico.

**Etapas em que houve auxílio:**
- Esclarecimento de dúvidas técnicas.
- Apoio na implementação de funcionalidades.
- Identificação e resolução de erros.
- Orientações sobre React, TypeScript, Node.js e Prisma.
- Apoio na organização e documentação do projeto.

**Finalidade:**

A inteligência artificial foi utilizada como ferramenta de suporte ao desenvolvimento, pesquisa e resolução de problemas, contribuindo para o aprendizado e a produtividade.

As sugestões geradas foram analisadas e aplicadas durante o desenvolvimento, com validações práticas das funcionalidades da aplicação.

## 📌 Considerações finais

O FUTMARKET foi desenvolvido com foco nos requisitos do desafio técnico, priorizando a experiência do usuário, a integração entre frontend e backend e a implementação de funcionalidades comuns em uma aplicação de comércio eletrônico.

## 👨‍💻 Desenvolvedor

**Umberto Signoretti**
