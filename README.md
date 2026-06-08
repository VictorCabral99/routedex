# RouteDex

App para quem gosta de **capturar todos os Pokémon de cada rota** antes de seguir
para a próxima área. Você escolhe o jogo e o RouteDex monta, local por local, a
lista de Pokémon selvagens — separados por método de encontro — com a chance de
encontro de cada um e o percentual de conclusão por área e total.

Dados vindos da [PokeAPI](https://pokeapi.co/).

## Funcionalidades

- **Seleção de jogo** por geração/versão (Red, Blue, ..., Scarlet, Violet).
- **Navegação por local** com busca e barra de progresso individual.
- **Áreas conectadas** (estilo Bulbapedia): com um local selecionado, botões
  "Ir para" levam só às áreas vizinhas, seguindo o caminho do jogo.
- **Abas por método de encontro**: Andando 🌿, Surfando 🌊, Pescando 🎣,
  Árvore/Headbutt 🌳, Rock Smash 🪨 e Outros ✨.
- **Chance de encontro (%)** e faixa de nível por Pokémon.
- **Percentual de conclusão** da área (aba e local) e total do jogo.
- **Progresso salvo** no navegador (localStorage), por versão de jogo.
- **Login com Google (opcional)** que sincroniza o progresso na nuvem
  (Firebase) entre dispositivos.
- Índice da região é montado **uma vez** e fica em cache local.

## Como rodar

```bash
npm install
npm run dev
```

Abra a URL exibida (padrão `http://localhost:5173`).

```bash
npm run build   # type-check + build de produção
npm run preview # serve o build
```

## Login com Google + progresso na nuvem (opcional)

O app funciona sem configuração (salvando só no navegador). Para habilitar
**login com Google** e **sincronizar o progresso entre dispositivos**, configure
um projeto Firebase:

1. Crie um projeto em [console.firebase.google.com](https://console.firebase.google.com/).
2. **Authentication** → Sign-in method → ative **Google**.
3. **Firestore Database** → criar banco (modo de produção).
4. **Configurações do projeto** → Seus apps → adicione um **App da Web** e copie
   o objeto de configuração (`apiKey`, `authDomain`, etc.).
5. Copie `.env.example` para `.env` e preencha os valores `VITE_FIREBASE_*`.
6. Em **Authentication → Settings → Authorized domains**, garanta que
   `localhost` (e seu domínio de produção) estejam liberados.

### Regras de segurança do Firestore

Para que cada treinador só leia/escreva o próprio progresso, use estas regras
em **Firestore → Regras**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/games/{version} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Estrutura dos dados: `users/{uid}/games/{version}` com `{ caught: number[], updatedAt }`.

Ao logar pela primeira vez num jogo, o progresso já salvo localmente é migrado
para a nuvem. Em outros dispositivos, a nuvem é a fonte da verdade.

## Artes de capa

As capas dos jogos ficam em `public/covers/{version}.webp`, servidas localmente
(sem depender de hotlink externo). Foram baixadas da Bulbagarden Archives e
otimizadas para webp (~480px) com `scripts/optimize-covers.mjs`:

```bash
npm run optimize:covers
```

Jogos sem capa caem num card com gradiente e o nome do jogo.

## Stack

React + TypeScript + Vite + Tailwind CSS v4 + Firebase (Auth + Firestore).

## Mapa de áreas conectadas

A PokeAPI não fornece quais áreas se conectam (qual rota leva a qual). Esse dado
é mantido manualmente em `src/data/connections.ts`, por região, como uma lista de
arestas não-direcionadas (`["pallet-town", "kanto-route-1"]`) que é expandida em
adjacência nos dois sentidos.

- Já vem com **Kanto** mapeado (vale para Red/Blue/Yellow/FireRed/LeafGreen).
- Para adicionar outra região: descubra os slugs em
  `https://pokeapi.co/api/v2/region/{id}`, monte a lista de arestas e registre em
  `CONNECTIONS`.
- Onde ainda não há dados, o app cai no fallback de lista alfabética + setas ← →.

## Observações

- A PokeAPI não fornece a ordem de progressão linear do jogo; por isso a lista
  lateral é alfabética, mas a navegação por "áreas conectadas" reconstrói o
  caminho do jogo onde há dados registrados.
- Um Pokémon conta como capturado em todos os locais onde aparece, refletindo a
  ideia de "já está na box".
- O botão ⟳ recria o índice do jogo a partir da API (limpa o cache local).
