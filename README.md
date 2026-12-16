# Alessandro Almeida · Data Analytics

Site pessoal com efeito parallax. HTML, CSS e JavaScript puros: sem build, sem dependências.

## Arquivos

- `index.html`: conteúdo (textos, projetos, links)
- `style.css`: visual e cores (variáveis no topo, em `:root`)
- `script.js`: efeito parallax e animações de entrada

Para editar o parallax, mude o `data-speed` de cada camada no `index.html` (0 = parado, valores maiores = mais movimento).

## Publicar no Cloudflare

1. Entre em dash.cloudflare.com → **Workers & Pages** → **Create** → aba **Pages** → **Connect to Git**.
2. Escolha este repositório e a branch `main`.
3. Framework preset: **None**. Build command: deixe vazio. Build output directory: `/`.
4. Clique em **Save and Deploy**.

A cada `git push` na `main`, o site é atualizado automaticamente.
