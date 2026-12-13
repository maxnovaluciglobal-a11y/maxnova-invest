# Contexto de producto, web y app (detalle)

> Movido desde `CLAUDE.md` el 13-dic-2026 sin cambios de contenido (recorte del CLAUDE.md). Las reglas y prohibiciones siguen resumidas en `CLAUDE.md`.

**Redirigido a la app (23-nov-2026, C6 de la auditoría de branding):** Inversiones vive dentro de
`app.moyiq.app/app/?open=invest-*`. `vercel.json` redirige con 308 `/`, `/landing`, `/index.html`, `/app`, `/app/*`,
`/faq.html`, `/perfil-inversor.html`, `/estado-mercado.html` (→ `invest-mercado`) y `/docs/*`. Siguen vivos `/api/*` (la app
los usa), `/datos-y-licencias.html`, `/terms.html`, `/privacy.html`, `/404.html`, íconos, fuentes, `robots.txt`, `sitemap.xml`
y `llms.txt`. `sw.js` es un kill switch (borra cachés, se desregistra, lleva a la app): **no redirigirlo nunca** (el
navegador no acepta redirects al actualizar un SW). Test: `test/c6-redirect-to-app.test.js`. Lo que sigue abajo sobre la
landing y la app de `/app` es histórico.
**Coherencia web (25-nov-2026, b2/c2/d aprobados por Walter):** `/`, `/index.html`, `/landing`, `/faq.html`, `/perfil-inversor.html`,
`/estado-mercado.html`, `/docs*`, `/_pausa*` y `/*.md` redirigen con 308 a `https://moyiq.app/inversiones` (la página indexable de la
función); `/app` y `/app/*` siguen yendo a la app. `estado-mercado` va a la página y no a `invest-mercado` porque quien llega desde un
buscador no tiene sesión (la app lo dejaría en el login) y la página sí describe Mercado. `privacy.html` y `terms.html` quedan como
**versión histórica**: aviso visible arriba, `noindex, follow` (meta y `X-Robots-Tag`), nav y pie hacia moyiq.app y fuera del sitemap;
pasar sus cláusulas a los textos de moyiq.app y redirigirlas espera la revisión del abogado (c3). El sitemap solo lista
`datos-y-licencias.html` (sigue viva: la usa el monitor de uptime) y `llms.txt` es una ficha corta que remite a `moyiq.app/llms.txt`.
**Rebrand Entrega 1 (17-nov-2026, D14 + D9/D18 mantenimiento):** el producto se llama
**moyiq · Inversiones** ("Inversiones de moyiq" en texto corrido; antes MOY IQ Invest). Versión de
mantenimiento: nombre, logo, íconos, legales (términos 2.2, privacidad 2.7) y `CACHE` del SW.
**Paleta violeta e Inter (18-nov-2026, revierte D9):** Invest usa los tokens v3.1 de la app (`/tokens-v3.css`,
violeta nivel 3, oscuro grafito) e Inter; ya no hay Navy/Latón/Papel ni IBM Plex (ver "Colores" en Gotchas). El newsletter no se renombra acá (D20, Fase 4). **Fecha de vigencia de las legales:** vive solo en `tools/vigencia.json`
(`null` = pendiente; términos, privacidad y los dos resúmenes de `app/index.html` muestran FECHA-DEL-DESPLIEGUE en un
`<span data-vigencia>`). El día del push a `main`, en el mismo commit: `node tools/set-vigencia.mjs AAAA-MM-DD && RELEASE=1 npm test`.
`test/legal-rebrand.test.js` falla en `main` o con `RELEASE=1` si queda algún marcador (el push despliega sin correr tests).
Textos: "moyiq · Inversiones" como nombre del sitio y en títulos ("X — moyiq · Inversiones"), "Inversiones de moyiq" en
prosa; `short_name` y `apple-mobile-web-app-title` siguen en "Inversiones" a secas (límite de largo en la pantalla de inicio). Las menciones a "MOY IQ" que siguen
en este archivo y en `DESIGN.md`/`PRODUCT.md`/migraciones son históricas.
**Beta pública gratuita desde el 08-oct-2026**: estuvo en pausa del 12-sep al 08-oct y el
relanzamiento v2 ya está en `main` (plan en `../../00 - Gestion/auditorias/2026-10-ux/04-PLAN-RELANZAMIENTO-INVEST.md`).
Su rol (producto, sección de MOY IQ o canal) se decide en el checkpoint del 5-nov (D-08 de la
auditoría 360). Cobro pausado hasta el disparador: 100 usuarios activos por semana, que se
mide con `invest_weekly_active` (`RUNBOOK.md` §6). Features nuevos solo con pedido explícito de
Walter; las correcciones de consistencia y la ejecución de la auditoría 360
(`../../00 - Gestion/auditorias/2026-10-18-auditoria-360/`) sí están habilitadas.
Deploy: un push a `main` redespliega por git el proyecto de Vercel `invest-moyiq` (team
`maxnovaluci-global`); ver `RUNBOOK.md` §5.
Desde el 21-oct-2026 (LND-7) `vercel.json` lleva `ignoreCommand`: un push que solo toca `test/`,
`tools/`, `supabase/`, `_pausa/`, `*.md` o `.impeccable/` (nada de eso se publica) no crea deployment
(queda "Canceled" por Ignored Build Step). Cualquier otro cambio, o un error del chequeo, sí construye.
Skew Protection está activa en el proyecto (12 h) pero no fija versiones en este sitio estático (C-49).
**Turnstile (SEG-1 / SEG-7, 21-oct-2026)**: el quiz (`perfil-inversor.html`) manda el lead a la Edge Function
`lead-submit` con el token del widget por `turnstile.js` (copia del de la landing; `SITE_KEY` es la clave pública
`moyiq-forms`, vacía = sin widget), y el login de `/app` pasa `options.captchaToken` en signIn, signUp y reset:
Supabase Auth es el mismo proyecto que MOY IQ, así que el captcha de Auth no se prende sin esto. Orden de
encendido en `financeos-app/docs/turnstile.md`.
## Entrada desde MOY IQ (módulo Inversiones, 30-oct-2026)

`app/lib/handoff.js` carga antes que todo y borra de la URL `#handoff=<token_hash>&uid=…&aporte=…`. `consumeHandoff()`
abre una sesión propia con `verifyOtp` (el token lo emite la Edge Function `invest-handoff`, en `financeos-app`). Misma
cuenta: no canjea. Sin sesión u otra cuenta (SEC-N1, login CSRF): canjea en un cliente sin `persistSession`, muestra "Vas a entrar
como a•••@dominio" (Continuar / No soy yo) y solo al confirmar hace `signOut({scope:'local'})` (si había otra) y `setSession`. Vencido: login normal con aviso. **Todo `signOut` de
este repo va con `scope:'local'`**: el global revoca también la sesión de MOY IQ (cuenta compartida). Los aportes llegan
como suma, se muestran en Hoy (`handoffAporteBanner`) y solo se escriben con "Ir a Aportes". `financeos-app` copia la
valuación de `app/lib/fx.js` en `src/utils/investValuation.js`: si cambia acá, cambia allá.

## Efectivo del portafolio (31-oct-2026)

`app/lib/ledger.js` (puro, tests en `test/ledger.test.js`) calcula efectivo, total aportado, valor actual y rendimiento
desde las operaciones. Cumple siempre ganancia = valor actual − aportado: unidades que están en operaciones y no en
Posiciones se siguen valuando (aviso con "Registrar la venta"), y posiciones sin operaciones cuentan como aporte a su costo.
Sin tipo de cambio no hay 1:1: el monto queda fuera y el rendimiento sin calcular. `localStorage` (`it_<uid>`) es la copia
de trabajo y `invest_operations` la cuenta (`ledgerSync`, `ledgerPush`); si la migración no está aplicada,
`LEDGER_TABLE=false` y todo sigue solo en el navegador. `portfolio_holdings` se sigue escribiendo igual: el panel de MOY IQ no cambió.

## Experimento interno (lab)

`app/lib/lab-gate.js` tiene la única lista de cuentas y carga `app/lib/lab-sugerido.js` después del login. Ese archivo agrega
la pestaña con `registerExtraTab`: `app/index.html` no contiene sus textos. Es la única excepción de `test/copy-guard.test.js`
y no se publica ni se anuncia (`PRODUCT.md`).

## Qué es

PWA de análisis de inversiones para LATAM (`app/index.html`). Landing en `index.html` +
páginas legales. `api/` son Vercel Edge Functions: Stripe checkout/webhook/billing portal y
cron de emails de trial (pausados en la beta), delete-account, check-plan y proxies de datos
de mercado (Yahoo Finance, Finnhub con respaldo en FMP, CoinGecko y mindicador.cl).
`package.json` dice `"name": "maxnova-invest"` y `.vercel/project.json` conserva el nombre
viejo `magnova-invest` (typos históricos de la LLC, MAXNOVA con X — no renombrar sin pedido,
ver `organizacion_naming_pendientes`); el proyecto real de Vercel es `invest-moyiq`
(mismo `projectId`).

## Diseño visual (21-oct-2026, aprobado por Walter: M1, M10, L3, L4)

Reglas en `DESIGN.md` y en la guía de marca (`financeos-workspace/branding/CLAUDE.md`):
- **Cifras en Inter tabular** (desde el 18-nov-2026; antes IBM Plex Sans): `--num` = `--font-sans`
  de `/tokens-v3.css`; `.num` con `tabular-nums lining-nums`. Héroe en Inter 600. Una sola familia
  (D2): los tickers van en Inter; mono del sistema (`--mono`) solo para teclas y la lista de
  tickers editable. Signo U+2212 y U+202F antes de %. Cada % de ganancia o pérdida lleva flecha dibujada (`dirPct`, `dirPp`).
- **Portafolio:** entre 1024 y 1279 px se ocultan Entrada, Peso y Stop (`.pc-x`); desde
  Portafolio la ficha abre en "Mi posición" (`openDrawer(t, precio, 'mine')`).
- **Hoy › Valor en el tiempo:** `app/lib/portfolio-history.js` (tests en
  `test/portfolio-history.test.js`) arma la serie con `/api/history` (1y, o 5y para Máx) y
  `CCY=X` para el tipo de cambio de cada día. Es el valor de las posiciones de HOY: no
  incluye compras, ventas ni dividendos (lo dice el pie). Comparación: SPY o ECH (Yahoo no
  publica el IPSA: `^IPSA` da 404). Nada de botones de compra o venta ni UI teñida por el mercado.
- **Fuentes:** Inter 4.1, los mismos `fonts/InterVariable-latin(-ext).woff2` (+ licencia OFL) que
  `financeos-app/public/fonts/`; detalle en `fonts.css`. Nunca Google Fonts.
