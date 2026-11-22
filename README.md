# Landing ADN · Dois Meios

Site estático. Não precisa de build, dependências nem frameworks: basta copiar a pasta para o servidor.

## Estrutura

```
index.html
assets/
  css/style.css      estilos, @font-face, grelha do kit, diagrama 5D, motion
  js/main.js         entradas ao scroll, CTA fixo em mobile, vídeos, eventos de clique
  fonts/             Delight (400 a 900) e Barlow Condensed itálico (400 a 600), alojadas no próprio site
  img/               logo, capas do portefólio, fotos do kit, poster do hero, OG, favicon
  video/             showreel do hero, kit Lugrade e 8 vídeos de portefólio
```

O HTML usa estilos inline porque foi exportado do protótipo. Podem passar para classes, desde que o aspeto fique igual.

## Testar localmente

```
cd adn-landing
python3 -m http.server 8000
```

## Antes de publicar (obrigatório)

1. **Agenda.** Todos os botões de marcação têm `data-cta="agendar"`, incluindo o CTA fixo em mobile. Troquem o `href` de todos pelo link da agenda (Calendly, Google, GHL…). Todos vão para o mesmo destino.
2. **Telefone.** No botão com `data-cta="telefone"`, usar `href="tel:+351XXXXXXXXX"`.
3. **Email.** Confirmar que hello@doismeios.com está operacional.
4. **Política de privacidade.** Pôr o URL no link do rodapé (`data-todo="privacidade"`).
5. **URL final.** Atualizar `canonical`, `og:url` e `og:image` no `<head>`. Estão a assumir `https://doismeios.com/adn/`.
6. **Testemunhos.** A secção do portefólio tem dois placeholders com borda tracejada (`[TESTEMUNHO REAL AQUI]`). Ou se substituem por citações reais e autorizadas, ou se removem antes de publicar.
7. **Tracking.** O `main.js` já envia `cta_agendar`, `cta_email` e `cta_telefone` para `gtag` e `fbq`, mas só se essas funções existirem. Falta instalar o GA4 e o Meta Pixel, só depois do consentimento, e configurar as conversões.
8. **Banner de cookies/RGPD.** É obrigatório se houver pixel ou analytics.

## Motion e usabilidade

- As secções entram com fade, uma subida de 14px e um blur de 4px, 650ms, uma vez por elemento (IntersectionObserver).
- A linha do Método 5D desenha-se quando o diagrama entra no ecrã. Em mobile fica vertical.
- Os botões reagem ao clique (scale 0.97) e a seta desliza no hover. Os cartões sobem 3px no hover, só em dispositivos com rato.
- No FAQ, a resposta aparece com um fade curto ao abrir.
- O CTA fixo em mobile (até 760px) aparece depois do hero e esconde-se no contacto e no rodapé.
- Com `prefers-reduced-motion` ativo, tudo isto fica desligado: os vídeos em loop param, não há entradas e o conteúdo aparece logo.
- Sem JavaScript, o conteúdo fica todo visível. As entradas só se ativam quando o script corre.

## Vídeos

- São cerca de 130 MB no total, em MP4 H.264 com faststart, por isso fazem streaming.
- O hero (2,5 MB) e o loop tocam sem som. Os restantes usam `preload="none"` e só carregam no play.
- O servidor tem de aceitar pedidos `Range`.
- Recomendado: `Cache-Control: public, max-age=31536000, immutable` em `/assets/`. Com limites de tráfego, ponderar um CDN para `assets/video/`.

## Fontes

- **Delight:** confirmar que a licença cobre uso web.
- **Barlow Condensed:** licença OFL, vinda do Fontsource. Fica alojada no site, sem pedidos ao Google Fonts.
