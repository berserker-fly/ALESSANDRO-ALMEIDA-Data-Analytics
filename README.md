# Alessandro Almeida · Data Analytics

Site pessoal com efeito parallax. HTML, CSS e JavaScript puros: sem build, sem dependências.

## Arquivos

- `public/index.html`: conteúdo (textos, projetos, links)
- `public/style.css`: visual e cores (paleta preto e dourado no topo, em `:root`)
- `public/script.js`: parallax, contadores e animações de entrada
- `public/img/`: imagens do site
- `wrangler.jsonc`: configuração de publicação no Cloudflare Workers

Para ajustar o parallax, mude o `data-speed` de cada camada no `index.html` (0 = parado, valores maiores = mais movimento).

## Publicação no Cloudflare

O projeto está conectado ao Cloudflare Workers (`alessandroalmeidadataanalyticsworker`).
A cada `git push` na `main`, o Cloudflare publica o conteúdo da pasta `public/` automaticamente.
