# Smart Arena | EquiSmart

MVP funcional gratuito para gestão de centros equestres. Esta versão corre no navegador, é responsiva e guarda os dados localmente com `localStorage`.

## O que está incluído

- Página pública com apresentação da Smart Arena
- Login e registo local
- Perfis: cliente, staff e administrador
- Dashboard por perfil
- Calendário de aulas
- Gestão de aulas
- Gestão de cavalos
- Gestão de clientes
- Gestão de staff
- Reservas e estados
- Pagamentos manuais e estados
- Presenças e faltas
- Observações de treino
- Mensagens e avisos
- Área futura Smart Jump
- Manifest PWA e service worker
- Esquema SQL preparado para Supabase

## Contas de teste

Todas usam a palavra-passe:

```text
123456
```

```text
Administrador: admin@smartarena.pt
Staff: staff@smartarena.pt
Cliente: cliente@smartarena.pt
```

## Como correr gratuitamente no computador

Abre um terminal nesta pasta e executa:

```powershell
python -m http.server 5173
```

Depois abre:

```text
http://localhost:5173
```

Também podes abrir diretamente o ficheiro `index.html`, mas para testar PWA/service worker é melhor usar o servidor local.

## Como publicar gratuitamente

1. Cria um repositório no GitHub chamado `smart-arena`.
2. Envia estes ficheiros para esse repositório.
3. Entra na Vercel.
4. Clica em `Add New Project`.
5. Escolhe o repositório `smart-arena`.
6. Mantém as opções por defeito.
7. Clica em `Deploy`.

A Vercel vai gerar um endereço gratuito parecido com:

```text
https://smart-arena.vercel.app
```

## Como ligar ao Supabase mais tarde

1. Cria um projeto no Supabase.
2. Abre `SQL Editor`.
3. Copia o conteúdo de `schema.sql`.
4. Executa o SQL.
5. Ativa o Supabase Auth.
6. Troca gradualmente o `localStorage` do ficheiro `app.js` por chamadas à API do Supabase.

## Custos iniciais

```text
GitHub: 0 €
Vercel: 0 €
Supabase Free: 0 €
Domínio próprio: opcional
```

## Próximas evoluções

- Substituir autenticação local por Supabase Auth
- Guardar dados em PostgreSQL/Supabase
- Criar regras de segurança RLS no Supabase
- Adicionar emails automáticos
- Adicionar pagamentos reais
- Adicionar notificações push
- Criar dashboards estatísticos mais completos
- Ligar Smart Jump a hardware/API real
