# CLAUDE.md

Guía para Claude Code al trabajar en este repo (`invest-web`, producto **Invest** de
MAXNOVA & Luci LLC — `invest.moyiq.app`). Hoy se llama **moyiq · Inversiones** y vive dentro de
`app.moyiq.app/app/?open=invest-*`; este sitio quedó para `/api/*`, legales históricas y redirects.

Recortado el 13-dic-2026: el detalle se movió, sin cambios, a `docs/claude/`. Leer el archivo que toque antes de trabajar en esa área:
| Archivo | Qué tiene |
|---|---|
| `docs/claude/contexto-producto.md` | Redirects a la app (C6) y a moyiq.app/inversiones, rebrand y paleta, vigencia de las legales, beta, deploy, Turnstile, handoff desde MOY IQ, ledger, lab, diseño visual |
| `docs/claude/supabase-rls-migraciones.md` | Supabase compartido con MOY IQ, auditorías de RLS (13-sep y 18-oct), colisión de `licenses`/`validate_license`, migraciones, lead magnet y auth compartida |
| `docs/claude/deploy-y-gotchas.md` | `vercel.json`, 404/favicon, tokens de color, íconos, ARS, relanzamiento v2, CSP, API de mercado, PostHog |

## Estado y alcance
- Beta pública gratuita desde el 08-oct-2026; cobro pausado hasta 100 usuarios activos por semana (`invest_weekly_active`, `RUNBOOK.md` §6).
- **Features nuevos solo con pedido explícito de Walter.** Correcciones de consistencia y la auditoría 360 sí están habilitadas.
- Si algo de esta guía contradice a `../../00 - Gestion/ESTADO.md`, gana `ESTADO.md`.
- Deploy: push a `main` redespliega el proyecto Vercel `invest-moyiq` (team `maxnovaluci-global`). `ignoreCommand` no construye si solo cambian `test/`, `tools/`, `supabase/`, `_pausa/`, `*.md` o `.impeccable/`. Rollback: `git revert <sha> && git push`.
- `package.json` dice `maxnova-invest` y `.vercel/project.json` `magnova-invest`: typos históricos, **no renombrar sin pedido**.

## Reglas de seguridad y prohibiciones (no mover de acá)
- **Repo público** hasta que se ejecute D-06/D16. Nada de kits pagos (UI8: Keel, Marlow, Pennwise…) ni capturas o código copiado de ellos. Las fuentes OFL (Inter) sí.
- **Supabase es el mismo proyecto que MOY IQ** (`nelwgbcddwiaimzbcuas`). Mirar siempre la base antes de asumir: los `.sql` pueden estar desactualizados. Consultas de solo lectura: `supabase db query --linked --project-ref nelwgbcddwiaimzbcuas -o json "<SQL>"`.
- **Nunca `supabase db push`** (historial de migraciones compartido con `financeos-app`). Flujo: `.sql` aditivo e idempotente → prueba local → dry run con `RAISE EXCEPTION` → `supabase db query --linked -f` → `supabase migration repair --status applied <versión> --linked --project-ref nelwgbcddwiaimzbcuas` → verificar con `SELECT`. Una columna nueva en `portfolio_holdings` necesita su `grant update (col)`.
- **No volver a correr** `20260615141400_stripe_schema_licenses_and_profiles.sql` (esquema viejo de `licenses`).
- **Todo `signOut` va con `scope:'local'`**: el global revoca también la sesión de MOY IQ (cuenta compartida).
- `api/` usa `SUPABASE_SERVICE_KEY` y filtra por el id que sale del JWT (`/auth/v1/user`), **nunca de un body**. El cliente usa anon key y agrega siempre `.eq("id"|"user_id", …)`.
- `api/delete-account.js` borra **solo datos de Invest**; nunca `auth.users` (compartido; la baja de cuenta va por `support@moyiq.app`).
- `stripe-webhook` verifica la firma y responde 200 `ignored:"billing_paused"`: no cambiarlo a 410 (Stripe deshabilitaría el endpoint).
- `sw.js` es un kill switch: **no redirigirlo nunca**.
- `signUp()` lleva `options.emailRedirectTo: window.location.origin` (lo usa el Auth Hook compartido): no borrarlo.
- CSP (`connect-src`: el sitio, Supabase y PostHog): el navegador no llama a proveedores de mercado, todo pasa por `/api/*`. Un tercero nuevo hay que sumarlo ahí o rompe en silencio.
- PostHog sin correo, sin IP del lado del cliente y sin almacenamiento en el dispositivo. Al cambiar `privacy.html`, `test/privacy-copy.test.js` en verde.
- **Prohibido volver a mostrar**: scores 0-100 por activo, señales BUY/SELL/Acumular/Reducir, niveles de entrada/objetivo, consenso de analistas, "tiempo real" o "~15 min" fijos (T18), botones de compra/venta o UI teñida por el mercado.
- Fuentes: Inter local (`fonts/`), **nunca Google Fonts**. Colores: solo `/tokens-v3.css` (copia literal de la app, la vigila `test/brd4-shared-tokens.test.js`); nada de Navy/Latón/Papel ni Plex.
- `app/lib/lab-sugerido.js` (experimento interno) no se publica ni se anuncia.
- `financeos-app/src/utils/investValuation.js` copia la valuación de `app/lib/fx.js`: si cambia acá, cambia allá.

## Antes de pushear
- Fecha de vigencia de legales: el día del push, en el mismo commit, `node tools/set-vigencia.mjs AAAA-MM-DD && RELEASE=1 npm test` (el push despliega sin correr tests).
- Validar sintaxis del JS inline: `node -e "new Function(<script de index.html>)"`.
- Al cambiar íconos o tokens: subir `?v=` en los `<link>`/manifest y `CACHE` en `sw.js`.

## Fuente de verdad
Creado el 13-sep-2026. Memoria relevante: `financeos_moy_iq_invest_auditoria_completa_20260913`,
`financeos_moy_iq_invest_pausa_decision_20260912` (**histórica**: la pausa terminó el 08-oct-2026; su regla
"no tocar invest-web" ya no rige), `invest_repo_path`, `organizacion_naming_pendientes`, y para el CRM/auth
`financeos_moy_iq_invest_crm_20260914`, `financeos_moy_iq_auth_email_hook_20260914`, `financeos_moy_iq_admin_notify_20260914`.
Plan de marca: `../../04 - Marca y Diseno/rebrand-startup-2026-11/PLAN.md`.
