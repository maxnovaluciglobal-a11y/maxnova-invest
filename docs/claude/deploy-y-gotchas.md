# Gotchas de deploy (detalle)

> Movido desde `CLAUDE.md` el 13-dic-2026 sin cambios de contenido (recorte del CLAUDE.md). Las reglas y prohibiciones siguen resumidas en `CLAUDE.md`.

## Gotchas de deploy (`RUNBOOK.md` / `vercel.json` / `package.json`)

- `vercel.json` tiene `outputDirectory: "."` — los assets estáticos van en la **raíz** del
  repo, no en `dist/` ni `public/` (excepto lo que ya vive en `public/`).
- **404 y favicon (C11, auditoría de branding viejo, 23-nov-2026):** `404.html` en la raíz es la página
  de error con marca (Vercel la sirve en cualquier ruta inexistente: solo rutas absolutas, `noindex`, sin
  analítica); `/favicon.ico` se reescribe a `/icon-32.png` (lupa blanca sobre #3C2282). Prueba:
  `test/c11-c6-branding-viejo.test.js`. Los redirects 308 de invest.moyiq.app hacia la sección
  Inversiones de la app (C6) se agregan recién cuando esa sección se publique.
- **Colores (BRD-4, v3.1 desde el 18-nov-2026; `tokens-v2.css` Navy/Latón retirado):** la paleta vive en
  `/tokens-v3.css`, **copia literal** de `financeos-app/src/styles/tokens.css` con 5 líneas de cabecera.
  Las 9 páginas lo cargan con `?v=N` antes de su `<style>` y solo agregan nombres propios que apuntan a
  semánticos v3 por rol: en la app `--grn` = `--color-brand-text`, `--grn-solid` = botón primario,
  `--card*`/`--bg` = superficies, `--pos/--neg` = textos de dato, barra lateral en `--color-brand-solid`
  (morado 800) con lima para "dónde estás"; en las públicas `--deep` (morado 900, nav y tarjetas sobre
  oscuro), héroe en `--gr-impulso`, franjas oscuras en `--gr-profundidad`, CTA lima con tinta
  (`--cta-bg/--cta-fg`, nunca blanco). Los gráficos leen `--chart-*`/`--color-income`/`--color-over` con
  `cssColor()` (normaliza a `rgb()` con comas para lightweight-charts). `test/brd4-shared-tokens.test.js`
  compara el cuerpo con un SHA-256 guardado (y con el archivo de la app si `../financeos-app` está al
  lado; no hay CI). Para resincronizar: `{ head -n 5 tokens-v3.css; cat ../financeos-app/src/styles/tokens.css; } > t && mv t tokens-v3.css`,
  nuevo hash en `APP_TOKENS_SHA256`, `?v=` en las 9 páginas y `CACHE` en `sw.js`. Guardas: `brd10-palette`,
  `a11y-contrast` (pares AA en claro/oscuro y sobre los degradados) y `rebrand-violeta` (sin
  `--navy/--laton/--papel`, sin Plex).
- **Ícono y logo (rebrand Entrega 1):** logotipo moyiq inline (`<symbol id="moyiq">`, currentColor:
  blanco sobre la franja morada, `--logo-fg` sobre claro; en la app `MOYIQ_LOGO`). Íconos = set oficial (lupa al 44 %
  sobre morado `#3C2282`), copiados con `sh tools/icons/build.sh` desde
  `financeos-workspace/branding/rebrand-2026-11/iconos-app/`. Al cambiarlos, subir `?v=` en los
  `<link>`, el manifest y `CACHE` en `sw.js` (cache-first para íconos y tokens).
- **ARS (UXP-8):** `/api/fx-ars` trae el dólar MEP y el oficial de DolarApi (caché de 3 h en el
  edge, cita obligatoria "DolarApi https://dolarapi.com" en `datos-y-licencias.html`). El MEP es
  el valor por defecto; sin MEP la app usa el oficial de `/api/fx-latam` y lo indica.
- **Relanzamiento v2 · beta pública gratuita (oct-2026, reemplaza el modo pausa T06):**
  - `index.html` es la landing de la beta (hero en Impulso, cuerpo blanco, como moyiq.app). `faq`,
    `perfil-inversor` y `estado-mercado` volvieron a la raíz; `_pausa/` queda como archivo
    (bloqueado por `.vercelignore` y redirect). `/app` vuelve a servirse (rewrite) con
    `X-Robots-Tag: noindex`; las páginas públicas ya no llevan noindex.
  - `app/index.html`: `INVEST_BETA=true` → `planOf()` devuelve `PLANS.beta` (todo
    desbloqueado) sin importar `profiles.plan`; no hay trial, upgrade ni portal de pago.
  - **Prohibido volver a mostrar** notas agregadas por activo (score 0-100), señales
    BUY/SELL/Acumular/Reducir, niveles de entrada/objetivo, consenso de analistas,
    "tiempo real" o "~15 min" fijos (T18). Cada indicador se muestra con rango y lectura
    (`app/lib/readings.js`, con tests) y cada precio con su frescura real
    (`quoteFreshness`, a partir de `marketTime` que devuelven `api/quote.js` y
    `api/crypto.js`). Riesgo: `computeRiskAtStop` / `concentrationAlternative` en
    `app/lib/risk.js` (límite 25 %).
  - Sentimiento (Fear & Greed compuesto) y Radar (Health Score + IA no conectada) ya no
    están en el código (verificado el 20-oct-2026, META-8): solo quedan los alias
    `sentiment`/`radar` → `decision` de `PAGE_ALIAS` (enlaces viejos), una llamada
    protegida a `radarSaveProfile` que no existe (no hace nada) y el comentario de los
    íconos del gauge.
  - Cobro: `create-checkout`, `billing-portal` y `trial-emails-cron` devuelven 410
    `billing_paused`. `stripe-webhook` **verifica la firma y responde 200**
    `{received:true, ignored:"billing_paused"}` (`BILLING_PAUSED=true`): el endpoint
    `invest-web-subscriptions` de la cuenta Stripe compartida sigue activo y un 410
    lo haría acumular fallos hasta deshabilitarse. El cron de trial sigue fuera de
    `vercel.json`.
  - Email a la lista de espera: borrador en `docs/relaunch-email.md` (no publicado:
    `*.md` está en `.vercelignore`).
  - `api/delete-account.js` borra **solo datos de Invest** (holdings, watchlist,
    consents, trial_emails, invest_activity_days, profiles). Nunca el `auth.users`: es compartido con MOY IQ;
    la baja de la cuenta se pide por `support@moyiq.app`.
  - Leads del quiz: `perfil-inversor.html` manda `p_consent_marketing`, que requiere la
    migración `financeos-app/supabase/migrations/20261009000100_*` aplicada antes del push.
  - `og-invest.png` se genera desde `tools/og/og-invest.html` (headless Chrome; `tools/`
    no se despliega). Términos con ley de Florida y el bloque de empresa de moyiq.app.
- Sin Supabase no hay login — es punto único de falla marcado como "Alto" sin plan B en
  `RUNBOOK.md`.
- Antes de push: `node -e "new Function(<script de index.html>)"` para validar sintaxis
  del JS inline (recordatorio propio del RUNBOOK).
- Rollback: `git revert <sha> && git push` (Vercel redespliega solo) o promote de un
  deploy anterior desde el dashboard.
- `package.json` no tiene build script real, solo `"test": "vitest run"`.
- CSP en `vercel.json` (19-oct-2026, C-33): `connect-src` solo permite el propio sitio, Supabase y
  PostHog. El navegador no habla con ningún proveedor de mercado: todo pasa por `/api/*`. Si
  alguna vez el cliente necesita llamar a un tercero, hay que sumarlo ahí o rompe en silencio.
  `unsafe-inline` sigue (script inline de ~410 KB y ~270 manejadores `onclick=`: quitarlo exige
  reescribir el SPA). HSTS con `includeSubDomains`. Los proxies CORS de terceros (allorigins,
  corsproxy) se quitaron el 19-oct-2026: sin `/api` (por ejemplo en `localhost`) la app no
  consulta datos de mercado. Para probarla con datos, `vercel dev` o interceptar `/api/*` en un
  navegador de pruebas con `_USE_EDGE=true`.
- API de mercado (C-33): `api/_lib/origin.js` responde 403 `origin_not_allowed` (sin llamar al
  proveedor) a un navegador con `Origin` ajeno; **sin `Origin` (curl, el newsletter) pasa**. No
  hay límite por IP en el código: en serverless un contador en memoria no se comparte entre
  instancias (ver `RUNBOOK.md` §4). `/api/earnings` usa Finnhub y FMP `/stable/earnings` de
  respaldo y dice `source` (null si no hubo dato). `GET /api/health` da el estado de cada
  proveedor (código y antigüedad del dato), sin claves, con 15 min de caché.
- Medición de uso (19-oct-2026): PostHog **sin correo, sin IP del lado del cliente y sin
  almacenamiento en el dispositivo** (`app/lib/analytics.js`: solo el id de la cuenta, perfil
  solo al identificarse, sin autocaptura ni grabación, `before_send` que limpia correos y
  recorta las URL). `ip:false` no tiene efecto en el SDK actual: descartar la IP es un ajuste
  del proyecto de PostHog. Al cambiar `privacy.html`, mantener `test/privacy-copy.test.js` en
  verde. Usuarios activos por semana: `app/lib/activity.js` + `RUNBOOK.md` §6.
