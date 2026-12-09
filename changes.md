## Resumo das alterações

- Corrigi o bloco CSS gerado (estava com as regras`font-family` corrompidas pelo entity`&quot;` )
- Estilos inline → CSS. Removidos os 329 atributos`style=` do HTML. Foram convertidos em 133 regras de classe semânticas , num bloco novo no fim do`style.css` :`/* ==== Estilos extraídos do HTML (refactor) ==== */` . Os`class="..."` existentes foram preservados (a nova classe foi anexada, não substituída).
- Correção de bug. As regras`font-family` geradas saíam corrompidas porque o`&quot;` (termina em`;` ) era separado como se fosse fim de declaração. Corrigido para`"Delight", system-ui, sans-serif` e`"Barlow Condensed", sans-serif` .

---

## Alterações seguintes (vídeos e afins)

### Vídeos locais → YouTube

- Removidos todos os `<video src="assets/video/*.mp4">`, substituídos por embeds `youtube-nocookie.com`.
- Hero: `epzjSTUXwbY` (desktop) e `oCPtugOYWfk` (mobile).
- Bento: comercial `EysQOd9P_8Y`, shorts `ypBcISx10TQ`, loop `lFUfescXXu4`.
- Portfólio (7 vídeos): `EysQOd9P_8Y`, `V4yoHg6yVB4`, `np--XEe05c4`, `RA8R3pA9OEA`, `8PPWOZDT8P4`, `KDdrbE0gfLc`, `fsACfAElRk4`.

### Fachada com miniatura + botão de play

- Os vídeos (exceto hero/loop) são "fachadas" (`.yt-facade`): mostram a miniatura (`https://i.ytimg.com/vi/<id>/maxresdefault.jpg`) com um botão de play; o iframe só é criado ao clicar.
- Criação do iframe no `main.js` (classe `.yt-embed` / `.yt-embed--fill`), com autoplay.
- Botão de play (`.yt-play`): fundo escuro mais pequeno — 52px e `rgba(10,10,10,.72)` — com seta branca.

### Grid do portfólio

- Portfólio passou a 7 vídeos e foi reorganizado numa grelha de 12 colunas: 3 na 1ª linha (`span 4`) e 4 na 2ª (`span 3`); breakpoints ≤1024px (`span 6`) e ≤560px (`span 12`).

### CTA sem link

- O CTA "Marcar conversa de 20 minutos" passou de `<a>` para `<p class="btn btn-preto">`, mantendo o alinhamento.

---

## Formulário de contacto

### Campos

- Substituído o marcador da secção de contacto por um formulário real: `Nome` (obrigatório), `Empresa` (obrigatório), `Email` (obrigatório), `Website` (opcional) e `Telefone` (opcional).
- "O que está a motivar este contacto?" — opcional, escolha múltipla (checkboxes): Feira, Aniversário ou evento, Novos clientes ou mercados, Modernização, Outro. Os `name` usam `motivo[]` para o PHP receber todos os valores como array.
- Estilos do formulário adicionados ao `global.css` (cartão branco sobre o gradiente, campos, checkboxes e botão).

### Envio (`send.php`)

- `send.php` atualizado para os campos do formulário: `nome`, `empresa`, `email`, `website`, `telefone` e `motivo[]`. Valida apenas `nome`, `empresa` e email; os restantes são opcionais.
- O honeypot passou de `website` para `empresa_url`, porque `website` passou a ser um campo real (o conflito descartava submissões legítimas).
- `CharSet` definido para UTF-8 (acentos). Os erros de SMTP vão para `error_log()` em vez de aparecerem na resposta.

### Confirmação na página

- `send.php` deixou de devolver HTML: passou a endpoint JSON (`{"success":true}` no sucesso; `{"success":false,...}` com 400/500 em erro).
- A confirmação passou a ser mostrada no `index.html`: o `main.js` intercepta o submit, envia via `fetch` (sem recarregar a página) e revela a mensagem em `.formulario-estado` (verde no sucesso, vermelho no erro). Sem `fetch`, faz a submissão normal.

### Cache busting

- Adicionado parâmetro de versão aos assets no `index.html`: `global.css?v=1` e `main.js?v=1`.
