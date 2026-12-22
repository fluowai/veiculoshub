# VeiculosHub — CRM para Concessionárias

Aplicação web em **React 19 + TypeScript + Vite 6 + Tailwind CSS** para gestão de concessionárias:

- **Estoque de Veículos**: KPIs, busca, filtro por status, cadastro em modal, edição inline validada e exclusão.
- **CRM de Vendas (Kanban)**: 6 estágios (`Novo Lead`, `Contato Feito`, `Proposta Enviada`, `Negociação`, `Vendido`, `Perdido`), drag-and-drop, criação de leads e histórico real de atividades.
- **Gestão de Documentos**: busca, filtro por tipo e status, anexo local (até 2 MB), download, alteração de status e exclusão.
- **Procurações**: cadastro, detalhes, alteração de status, exclusão e geração real de documento imprimível/PDF.
- **Entrada/Saída de Veículos**: controle completo de movimentações de pátio com quilometragem, responsável e motivo.
- **Autenticação local & Persistência**: sessão e dados persistidos em `localStorage` (prontos para troca por API/BaaS em `context/DataContext.tsx` e `context/AuthContext.tsx`).

## Scripts

```bash
npm install
npm run dev        # Servidor de desenvolvimento em http://localhost:3000
npm run typecheck  # Checagem estrita de tipos TypeScript
npm run build      # Build de produção em dist/
npm run preview    # Pré-visualização do build
```

## Contas de demonstração

Qualquer senha é aceita no modo local:
- `ana@veiculoshub.com.br` (Gerente de Vendas)
- `joao@veiculoshub.com.br` (Consultor de Vendas)
- `admin@veiculoshub.com.br` (Administrador)

## Deploy com Docker

```bash
docker build -t veiculoshub .
docker run -p 8080:80 veiculoshub
```
