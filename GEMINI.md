# Regras Obrigatórias do Projeto Aurora

Após concluir **qualquer** implementação, alteração de código ou ajuste de conteúdo neste repositório, é obrigatório executar sempre os seguintes passos antes de encerrar:

1. Validar a build localmente executando:
   ```sh
   npm run build
   ```
2. Garantir que a build concluiu sem erros.
3. Versionar e publicar as alterações:
   - Na branch `main`: executar `git add`, `git commit` e `git push` para `origin/main`.
   - Em uma branch separada: executar `git add`, `git commit`, `git push` da branch e abrir um Pull Request para `main`.
