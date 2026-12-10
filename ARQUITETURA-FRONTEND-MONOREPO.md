# Arquitetura do Frontend — Migração para Monorepo e Instanciação (Fase 2)

> **Projeto:** Orderly Framework  
> **Escopo:** Definição arquitetural (ADR) e guia prático para transformar o repositório Next.js da Fase 1 em um Monorepo com pacote de framework (`@orderly/core`) e 3 aplicações independentes (`burguer`, `pharma`, `pcbuilder`).

---

## 1. Contexto e Problema

Na **Fase 1**, o frontend em **Next.js** foi construído em um repositório próprio, totalmente orientado ao domínio da **Hamburgueria Delivery** (vocabulário de lanches/ingredientes, frete fixo por bairros, regras visuais de cancelamento e tela de promoções de vencimento).

Na **Fase 2**, o backend evoluiu para um projeto **Maven Multi-Módulo** composto por um núcleo reutilizável (`orderly-framework`) e três aplicações consumidoras (`instance-burguer`, `instance-pharma`, `instance-pcbuilder`). Surgiu então o desafio arquitetural no frontend:

1. **Como reaproveitar ~80–90% das telas, fluxos, hooks e clientes HTTP** já prontos no Next.js?
2. **Como acomodar variações reais de domínio e UX** entre uma Hamburgueria, uma Farmácia de Manipulação e uma Loja de Montagem de PCs sem espalhar `if (instance === ...)` pelos componentes?
3. **Como manter tudo em um único repositório de frontend**, evitando o custo operacional de manter e sincronizar 3 repositórios Git separados?

---

## 2. Decisão Arquitetural (ADR)

### Alternativas Avaliadas

| Alternativa | Descrição | Veredito |
| :--- | :--- | :--- |
| **A. 3 Repositórios Separados (Forks)** | Clonar o repo da Fase 1 três vezes e alterar cada cópia. | **Rejeitada.** Qualquer correção de bug em autenticação, carrinho ou estoque exigiria replicação manual em 3 repos; fere diretamente o princípio de reúso de framework. |
| **B. App Next.js Único (*White-label* por `.env`)** | Um único app trocando textos e cores via `NEXT_PUBLIC_INSTANCE`. | **Rejeitada.** Embora rápida no início, engessa rotas exclusivas e tende a acumular condicionais (`switch/if`) quando os fluxos divergem entre instâncias. |
| **C. Monorepo com Workspaces (`packages/` + `apps/`)** | Um pacote central `@orderly/core` (*Frozen Spots*) consumido por 3 apps Next.js enxutos em `apps/*` (*Hot Spots*). | **Escolhida.** Espelha 1-para-1 a arquitetura do backend, garante inversão de dependência real entre pacotes e dá autonomia total de rotas, tema e composição para cada instância. |

### Paralelo Direto: Backend vs. Frontend

```mermaid
flowchart TB
    subgraph Backend ["Repositório Backend (Maven Multi-Module)"]
        BF["orderly-framework (JAR)"]
        BB["instances/instance-burguer (:8080)"] --> BF
        BP["instances/instance-pharma (:8081)"] --> BF
        BPC["instances/instance-pcbuilder (:8082)"] --> BF
    end

    subgraph Frontend ["Repositório Frontend (pnpm Workspaces)"]
        FC["packages/orderly-core (@orderly/core)"]
        FB["apps/burguer (:3000)"] --> FC
        FP["apps/pharma (:3001)"] --> FC
        FPC["apps/pcbuilder (:3002)"] --> FC
    end

    FB -. "REST / JSON" .-> BB
    FP -. "REST / JSON" .-> BP
    FPC -. "REST / JSON" .-> BPC
```

---

## 3. Estrutura de Pastas Alvo (Repositório Frontend)

Utilizaremos **pnpm workspaces** (nativo, rápido e sem duplicação de `node_modules` em disco). Opcionalmente, o `turbo` (Turborepo) pode ser adicionado apenas como orquestrador de scripts paralelos.

```text
orderly-frontend/                       <-- Raiz do Monorepo Frontend
├── package.json                        <-- Scripts globais (dev:all, dev:burguer, build, lint)
├── pnpm-workspace.yaml                 <-- Define workspaces: ["packages/*", "apps/*"]
├── tsconfig.base.json                  <-- Configuração TypeScript base compartilhada
│
├── packages/
│   └── orderly-core/                   <-- 📦 O FRAMEWORK DE FRONTEND (@orderly/core)
│       ├── package.json                <-- Exporta módulos TS/TSX direto (sem build prévio)
│       ├── tsconfig.json
│       └── src/
│           ├── api/                    <-- Cliente HTTP base, interceptors JWT, tratamento de erros
│           ├── types/                  <-- Contratos/DTOs base (Product, StockItem, StockLot, Sale, Insight)
│           ├── provider/               <-- OrderlyProvider + Contexto de Inversão de Controle (IoC)
│           ├── hooks/                  <-- useAuth, useCatalog, useCart, useSales, useStock, useInsights
│           ├── components/             <-- Design System base + componentes agnósticos de domínio
│           │   ├── ui/                 <-- Button, Card, Modal, Badge, DataTable, Input...
│           │   ├── catalog/            <-- ProductGrid, RecipeTable, ProductFormBase...
│           │   ├── sales/              <-- CartDrawer, CheckoutLayout, OrderCard, OrderTimeline...
│           │   ├── stock/              <-- StockItemTable, LotList, MovementHistory...
│           │   ├── store/              <-- StoreStatusBanner, StoreControlPanel...
│           │   └── insights/           <-- ForecastChart, RestockSuggestionsTable, CriticalLotsSection...
│           └── templates/              <-- Páginas completas prontas para reuso pelas instâncias
│               ├── LoginPageTemplate.tsx
│               ├── StorefrontTemplate.tsx
│               ├── CheckoutPageTemplate.tsx
│               ├── OrdersAdminTemplate.tsx
│               ├── StockAdminTemplate.tsx
│               └── InsightsAdminTemplate.tsx
│
└── apps/                               <-- 🚀 AS 3 APLICAÇÕES INSTANCIADAS
    │
    ├── burguer/                        <-- INSTÂNCIA 1: Hamburgueria (:3000 -> API :8080)
    │   ├── next.config.ts              <-- transpilePackages: ["@orderly/core"]
    │   ├── package.json                <-- depende de "@orderly/core": "workspace:*"
    │   ├── .env.local                  <-- NEXT_PUBLIC_API_URL=http://localhost:8080
    │   └── src/
    │       ├── config/burger.config.tsx <-- Tema, dicionário de termos e políticas da Hamburgueria
    │       ├── components/             <-- Ex: NeighborhoodSelect, ExpiryPromoCard
    │       └── app/                    <-- App Router enxuto delegando aos templates do @orderly/core
    │
    ├── pharma/                         <-- INSTÂNCIA 2: Farmácia de Manipulação (:3001 -> API :8081)
    │   ├── next.config.ts
    │   ├── package.json
    │   ├── .env.local                  <-- NEXT_PUBLIC_API_URL=http://localhost:8081
    │   └── src/
    │       ├── config/pharma.config.tsx <-- Tema clínico, termos farmacêuticos e travas sanitárias
    │       ├── components/             <-- Ex: QuarantineAlertCard, ThermalShippingInfo
    │       └── app/
    │
    └── pcbuilder/                      <-- INSTÂNCIA 3: Montagem de PCs (:3002 -> API :8082)
        ├── next.config.ts
        ├── package.json
        ├── .env.local                  <-- NEXT_PUBLIC_API_URL=http://localhost:8082
        └── src/
            ├── config/pc.config.tsx     <-- Tema tech/dark, termos de hardware e políticas de montagem
            ├── components/             <-- Ex: BundleSuggestionCard, AssemblyFeeBreakdown
            └── app/
```

---

## 4. Pontos Fixos (*Frozen Spots*) vs. Pontos Variáveis (*Hot Spots*)

Para evitar que o `@orderly/core` conheça detalhes das instâncias, toda variação é injetada pelas aplicações em `apps/*` através de **Configuração Tipada**, **Políticas de UI (*Strategy*)** e **Composição de Componentes (*Slots/Templates*)**.

### 4.1. O que fica fixo em `packages/orderly-core` (*Frozen Spots*)
- **Comunicação e Sessão:** autenticação JWT/cookies, renovação/logout, cliente HTTP parametrizado pela `apiUrl` do provider e tratamento padronizado de erros `4xx/5xx` vindos do Spring Boot (como erros de validação de lote ou loja fechada).
- **Estado e Fluxos Invariantes (*Make-to-Order*):** montagem do carrinho, submissão de pedido, listagem e atualização de status de pedidos, cadastro de insumos e entrada de lotes, controle manual/automático da loja e consumo do dashboard diário de insights.
- **Templates de Página:** estrutura de layout administrativo e vitrine do cliente, recebendo *slots* opcionais para trechos variáveis.

### 4.2. O que varia em cada `apps/<instancia>` (*Hot Spots*)

| Hot Spot no Frontend | `apps/burguer` (Hamburgueria) | `apps/pharma` (Farmácia de Manipulação) | `apps/pcbuilder` (Montagem de PCs) |
| :--- | :--- | :--- | :--- |
| **1. Tema Visual (`globals.css`)** | Tons quentes (vermelho/âmbar), visual gastronômico. | Tons clínicos (verde-água/azul/branco), alta legibilidade sanitária. | Tema escuro (*dark/slate* com ciano/roxo), estética de hardware. |
| **2. Vocabulário Ubíquo (`labels`)** | Produto $\rightarrow$ *Lanche*; Receita $\rightarrow$ *Ficha Técnica*; Insumo $\rightarrow$ *Ingrediente*. | Produto $\rightarrow$ *Fórmula Magistral*; Receita $\rightarrow$ *Composição*; Insumo $\rightarrow$ *Princípio Ativo / Embalagem*. | Produto $\rightarrow$ *Setup / Máquina*; Receita $\rightarrow$ *Lista de Peças (BOM)*; Insumo $\rightarrow$ *Componente*. |
| **3. Checkout e Frete (`CheckoutSlot` / `PricingBreakdown`)** | Seletor de bairros atendidos + taxa de entrega local. | Exibição de taxa técnica de manipulação + aviso de frete especial térmico. | Exibição de mão de obra de montagem/*stress test* + seguro `ad valorem` (1,5%). |
| **4. Política de Cancelamento (`canCancelOrder`)** | Botão "Cancelar Pedido" visível/ativo apenas em `PENDENTE`. | Botão "Cancelar Pedido" visível/ativo apenas em `PENDENTE` (bloqueado em manipulação). | Botão "Cancelar Pedido" ativo tanto em `PENDENTE` quanto em `EM_PREPARO` (estorno integral de peças). |
| **5. Estoque e Lotes (`StockLotPolicy`)** | Destaque de validade curta (FEFO tradicional). | Validade obrigatória com alerta visual para `< 30 dias` e aviso de lote único (ANVISA) + perda técnica (+5%). | Foco na data de recebimento (`receivedAt` / FIFO), tratando validade como não aplicável para peças. |
| **6. Renderizador de Lotes Críticos (`CriticalLotSlot` em Insights)** | Renderiza card comercial de **Sugestão de Promoção de Vencimento**. | Renderiza alerta regulatório de **Quarentena e Descarte Sanitário** (sem sugerir promoção). | Renderiza card de *Aging Stock* (>90d) sugerindo **Kit Promocional / Bundle de Upgrade**. |

---

## 5. Como Implementar a Inversão de Dependência no React/Next.js

### 5.1. Contrato de Configuração no `@orderly/core`

Em `packages/orderly-core/src/provider/OrderlyContext.tsx`, definimos a interface que toda instância deve fornecer ao inicializar o app:

```tsx
// packages/orderly-core/src/provider/OrderlyContext.tsx
import { ReactNode } from "react";
import { SaleStatus, CriticalLotEvaluation } from "../types";

export interface OrderlyDomainLabels {
  brandName: string;
  brandSubtitle: string;
  productSingular: string;      // "Lanche" | "Fórmula" | "Setup"
  productPlural: string;        // "Cardápio" | "Fórmulas" | "Catálogo de Setups"
  recipeTitle: string;          // "Ficha Técnica" | "Composição Magistral" | "Lista de Peças (BOM)"
  stockItemSingular: string;    // "Ingrediente" | "Insumo Farmacêutico" | "Componente"
  productionStageLabel: string; // "Na Chapa" | "Em Manipulação" | "Na Bancada de Montagem"
}

export interface OrderlyUiPolicies {
  /** Define em quais status a UI habilita a ação de cancelamento pelo usuário/operador */
  canCancelSale: (status: SaleStatus) => boolean;
  /** Define se o formulário e a tabela de lotes destacam validade perecível */
  usesPerishableExpiry: boolean;
}

export interface OrderlyComponentSlots {
  /** Bloco extra ou customizado de endereço/frete no Checkout */
  renderAddressExtras?: () => ReactNode;
  /** Renderização especializada dos alertas de lotes críticos no painel de Insights */
  renderCriticalLotsPanel: (evaluation: CriticalLotEvaluation) => ReactNode;
}

export interface OrderlyInstanceConfig {
  instanceId: "burguer" | "pharma" | "pcbuilder";
  apiBaseUrl: string;
  labels: OrderlyDomainLabels;
  policies: OrderlyUiPolicies;
  slots: OrderlyComponentSlots;
}
```

### 5.2. Registro na Instância (`apps/pcbuilder/src/app/layout.tsx`)

Cada app Next.js envolve suas rotas com o `<OrderlyProvider>` passando sua própria configuração e seu `globals.css`:

```tsx
// apps/pcbuilder/src/app/layout.tsx
import "./globals.css"; // Variáveis CSS do tema da Loja de PCs
import { OrderlyProvider } from "@orderly/core";
import { pcBuilderConfig } from "../config/pc.config";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <OrderlyProvider config={pcBuilderConfig}>
          {children}
        </OrderlyProvider>
      </body>
    </html>
  );
}
```

E nas rotas comuns (por exemplo `apps/pcbuilder/src/app/admin/orders/page.tsx`), a instância apenas reexporta ou compõe o template pronto do framework:

```tsx
// apps/pcbuilder/src/app/admin/orders/page.tsx
import { OrdersAdminTemplate } from "@orderly/core";

export default function OrdersPage() {
  return <OrdersAdminTemplate />;
}
```

Se uma instância precisar de uma página exclusiva (ex.: um montador passo a passo no `pcbuilder` ou envio de dados de receita no `pharma`), basta criar a rota normalmente dentro do `src/app/` daquela instância, sem afetar as demais.

---

## 6. Configurações Técnicas Essenciais do Monorepo

Estes 4 arquivos resolvem 99% das dúvidas de configuração de Next.js em monorepo:

### 6.1. `pnpm-workspace.yaml` (na raiz)
```yaml
packages:
  - "packages/*"
  - "apps/*"
```

### 6.2. `package.json` (na raiz)
Permite subir qualquer instância isoladamente ou as 3 juntas para a demonstração:
```json
{
  "name": "orderly-frontend-monorepo",
  "private": true,
  "scripts": {
    "dev:burguer": "pnpm --filter @orderly/burguer dev --port 3000",
    "dev:pharma": "pnpm --filter @orderly/pharma dev --port 3001",
    "dev:pcbuilder": "pnpm --filter @orderly/pcbuilder dev --port 3002",
    "dev:all": "pnpm --parallel --filter \"./apps/*\" dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint"
  }
}
```

### 6.3. `packages/orderly-core/package.json` (Internal Package Pattern)
Exporta diretamente o código `.ts` / `.tsx`. Quem faz o bundle é o próprio Next.js de cada app — **não é necessário rodar `tsc` ou `tsup` em modo watch no pacote core**:
```json
{
  "name": "@orderly/core",
  "version": "0.1.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./styles/*": "./src/styles/*"
  },
  "peerDependencies": {
    "next": ">=15.0.0",
    "react": ">=19.0.0",
    "react-dom": ">=19.0.0"
  }
}
```

### 6.4. `next.config.ts` e Tailwind CSS em cada `apps/<instancia>`

1. **Transpilação do pacote interno (`apps/*/next.config.ts`):**
   ```ts
   import type { NextConfig } from "next";

   const nextConfig: NextConfig = {
     transpilePackages: ["@orderly/core"],
   };

   export default nextConfig;
   ```

2. **Varredura de classes do Tailwind CSS:**
   > [!IMPORTANT]
   > Por padrão, o Tailwind só escaneia a pasta do próprio app. Para que as classes utilitárias escritas nos componentes de `packages/orderly-core` sejam geradas no CSS final, inclua o caminho do pacote core:
   - **Se usar Tailwind v4 (`globals.css`):**
     ```css
     @import "tailwindcss";
     @source "../../../../packages/orderly-core/src";
     ```
   - **Se usar Tailwind v3 (`tailwind.config.ts`):**
     ```ts
     content: [
       "./src/**/*.{ts,tsx}",
       "../../packages/orderly-core/src/**/*.{ts,tsx}",
     ]
     ```

3. **Tematização por CSS Variables (`globals.css` de cada instância):**
   Os componentes do `@orderly/core` usam tokens semânticos (`bg-primary`, `text-primary-foreground`, `bg-surface`, etc.) mapeados para variáveis CSS (`--primary`, `--surface`). Assim, trocar toda a identidade visual entre `burguer`, `pharma` e `pcbuilder` resume-se a redefinir os valores `:root` no `globals.css` de cada app.

---

## 7. Roteiro Passo a Passo para a Refatoração

Quando abrir o repositório do frontend para iniciar o trabalho, siga esta ordem incremental para nunca ficar com o projeto quebrado por muito tempo:

- [ ] **Passo 1 — Estruturar o Workspace preservando o histórico Git:**
  - Criar as pastas `apps/` e `packages/orderly-core/src/`.
  - Mover a aplicação atual inteira para `apps/burguer/` usando `git mv` (preserva o `git blame` de todo o código da Fase 1).
  - Criar `pnpm-workspace.yaml` e o `package.json` raiz; rodar `pnpm install` e validar que `pnpm dev:burguer` sobe normalmente na porta `3000`.

- [ ] **Passo 2 — Conectar o `@orderly/core` vazio ao `apps/burguer`:**
  - Criar `packages/orderly-core/package.json` (`"name": "@orderly/core"`).
  - Adicionar `"@orderly/core": "workspace:*"` em `apps/burguer/package.json`.
  - Configurar `transpilePackages: ["@orderly/core"]` no `next.config.ts` e o caminho do core no Tailwind.
  - Testar a importação de um componente simples vindo de `@orderly/core`.

- [ ] **Passo 3 — Extrair a infraestrutura e os componentes base para `packages/orderly-core`:**
  - Mover cliente HTTP (`fetch`/Axios), contextos de autenticação, tipos/DTOs e componentes visuais genéricos (`ui/`) de `apps/burguer` para `packages/orderly-core`.
  - Trocar a URL fixa da API para ler de `useOrderlyConfig().apiBaseUrl`.

- [ ] **Passo 4 — Desacoplar os *Hardcodings* da Hamburgueria:**
  - Criar o `OrderlyProvider` e o contrato `OrderlyInstanceConfig`.
  - Substituir textos literais ("Hambúrguer", "Ingrediente", "Na Chapa"), seletor fixo de bairros de Natal, trava fixa de botão de cancelamento e card fixo de promoção de vencimento pelas propriedades `labels`, `policies` e `slots` do contexto.
  - Mover os componentes exclusivos da hamburgueria (`NeighborhoodSelect`, `ExpiryPromoCard`) e `burger.config.tsx` para `apps/burguer/src/`.
  - **Marco de validação:** `apps/burguer` (`:3000`) funcionando 100% idêntico à Fase 1 conectado ao `instance-burguer` (`:8080`).

- [ ] **Passo 5 — Instanciar `apps/pharma` e `apps/pcbuilder`:**
  - Criar `apps/pharma` (`:3001` $\rightarrow$ API `:8081`) com tema clínico, `pharma.config.tsx` e `QuarantineAlertCard`.
  - Criar `apps/pcbuilder` (`:3002` $\rightarrow$ API `:8082`) com tema tech escuro, `pc.config.tsx`, `canCancelSale` aceitando `PENDENTE | EM_PREPARO` e `BundleSuggestionCard`.

---

## 8. Checklist de Qualidade Arquitetural (Conformidade do Framework)

Antes de fechar a entrega do frontend, valide os mesmos princípios exigidos no backend:

1. **Inversão de Dependência Estrita:** Nenhum arquivo dentro de `packages/orderly-core` pode importar nada de `apps/burguer`, `apps/pharma` ou `apps/pcbuilder`.
2. **Zero Condicional de Instância no Core:** O pacote `@orderly/core` **não deve conter** `if (instanceId === "pharma")` para decidir regras de negócio ou UI — toda variação comportamental deve entrar via `policies` ou `slots` definidos em `OrderlyInstanceConfig`.
3. **Ausência de Termos de Hamburgueria no Core:** Nenhum label fixo como *"Lanche"*, *"Ponta Negra"* ou *"Promoção de Vencimento"* deve restar nos templates compartilhados.
4. **Execução Simultânea na Demonstração:** Os 3 frontends (`:3000`, `:3001`, `:3002`) devem subir em paralelo via `pnpm dev:all`, cada um conversando de forma isolada com sua respectiva instância do backend (`:8080`, `:8081`, `:8082`).
