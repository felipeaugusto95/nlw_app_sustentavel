# Servidor

Use Node.js 24. Na pasta `server`, instale as dependências e inicie o servidor:

```sh
npm ci --ignore-scripts
npm run knex:migrate
npm run server
```

O `better-sqlite3` inclui binários pré-compilados. Em plataformas com um desses binários, `--ignore-scripts` evita que o npm tente recompilar o driver via `node-gyp`. [Detalhes do npm](https://github.com/npm/cli/issues/9837)

Em um banco vazio, rode `npm run knex:seed` após as migrations para cadastrar os itens iniciais. Para atualizar um banco existente, faça uma cópia de segurança de `src/database/database.sqlite` antes de rodar as migrations.
