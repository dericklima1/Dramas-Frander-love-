# Deploy no Netlify - 1D Dramas Erander Love

Este guia explica como fazer o deploy do site no Netlify.

## Pré-requisitos

- Conta no Netlify (gratuita)
- Repositório Git (GitHub, GitLab ou Bitbucket)
- Banco de dados MySQL/TiDB configurado

## Passos para Deploy

### 1. Preparar o Repositório

Faça commit de todos os arquivos do projeto:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <seu-repositorio>
git push -u origin main
```

### 2. Conectar ao Netlify

1. Acesse [netlify.com](https://netlify.com) e faça login
2. Clique em "Add new site" → "Import an existing project"
3. Conecte seu repositório Git
4. Selecione o repositório do projeto

### 3. Configurar Build Settings

O Netlify detectará automaticamente as configurações do `netlify.toml`:

- **Build command**: `pnpm build`
- **Publish directory**: `dist`

### 4. Configurar Variáveis de Ambiente

No painel do Netlify, vá em "Site settings" → "Environment variables" e adicione:

**Obrigatórias:**
- `DATABASE_URL` - String de conexão MySQL/TiDB
- `JWT_SECRET` - Chave secreta para JWT (gere uma aleatória)
- `OAUTH_SERVER_URL` - URL do servidor OAuth Manus
- `VITE_APP_ID` - ID da aplicação Manus
- `VITE_OAUTH_PORTAL_URL` - URL do portal OAuth
- `OWNER_OPEN_ID` - OpenID do proprietário
- `OWNER_NAME` - Nome do proprietário

**Opcionais:**
- `VITE_APP_TITLE` - Título do site (padrão: "1D Dramas Erander Love")
- `VITE_APP_LOGO` - URL da logo

### 5. Deploy

1. Clique em "Deploy site"
2. Aguarde o build completar
3. Seu site estará disponível em `https://seu-site.netlify.app`

## Configuração de Domínio Customizado

1. No painel do Netlify, vá em "Domain settings"
2. Clique em "Add custom domain"
3. Siga as instruções para configurar DNS

## Banco de Dados

O projeto requer um banco de dados MySQL/TiDB. Recomendações:

- **PlanetScale** - MySQL serverless gratuito
- **TiDB Cloud** - TiDB serverless com tier gratuito
- **Railway** - MySQL com tier gratuito

### Executar Migrações

Após configurar o banco, execute as migrações:

```bash
pnpm db:push
```

E popule as categorias:

```bash
pnpm exec tsx seed-categories.mjs
```

## Troubleshooting

### Build falha

- Verifique se todas as variáveis de ambiente estão configuradas
- Verifique os logs de build no Netlify

### Erro de conexão com banco

- Verifique se `DATABASE_URL` está correta
- Certifique-se que o banco está acessível publicamente
- Verifique se as migrações foram executadas

### Autenticação não funciona

- Verifique `JWT_SECRET`, `OAUTH_SERVER_URL` e outras variáveis OAuth
- Certifique-se que o domínio está configurado no Manus OAuth

## Suporte

Para mais informações sobre o Netlify, consulte a [documentação oficial](https://docs.netlify.com).
