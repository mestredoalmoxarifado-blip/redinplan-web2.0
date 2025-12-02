# Redinplan — Next.js 14

Template com:
- Splash com logo
- Login (usuário/senha) via localStorage
- Dashboard com planilha (data, gasto, valor) e cálculo automático do total e do 'tenho'
- Configurações de salário (dia 20 / 5º dia útil / ambos)
- Estilo preto com detalhes em vermelho

Rodar local:
npm install
npm run dev

Deploy: subir no GitHub e conectar ao Vercel.



## Preparar para GitHub & Vercel

1. Inicialize git, adicione todos os arquivos e faça commit:
   ```
   git init
   git add .
   git commit -m "Redinplan: projeto Next.js pronto para deploy"
   git branch -M main
   ```

2. Crie repositório no GitHub e adicione o remote:
   ```
   git remote add origin git@github.com:SEU_USUARIO/SEU_REPO.git
   git push -u origin main
   ```

3. No Vercel:
   - Conecte o repositório recém-pushado.
   - Configure as variáveis de ambiente se for usar backend.
   - Em Domains, adicione seu domínio e siga as instruções de DNS (veja DNS.md).

Observação: já ajuste seu domínio em `DNS.md` se quiser instruções específicas.
