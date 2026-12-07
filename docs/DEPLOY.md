# Despliegue en AWS Amplify (instructor)

El sitio es estático: `node scripts/build.mjs` genera `dist/` (sitio + diapositivas + muro de participantes).
`amplify.yml` ya define el build; **no requiere `npm install`**, así que cada despliegue tarda ~1 minuto.

## Opción A — CI/CD con GitHub (recomendada: cada merge a `main` despliega)
1. Consola de AWS → **Amplify** → *Create new app* → **GitHub** → autoriza → repo `gamgustavo/workshop-claude-code-ia`, rama `main`.
2. Amplify detecta `amplify.yml` automáticamente. *Save and deploy*.
3. (Opcional) Habilita **Previews de Pull Request**: *Hosting → Previews* → activa para `main`. Cada PR de los participantes
   tendrá su propia URL temporal para ver su tarjeta antes del merge. (Los PR desde forks requieren habilitar previews de forks.)
4. (Opcional) **Notificaciones**: *Hosting → Notifications* para avisar por correo de fallos de build.

## Opción B — Despliegue manual (sin GitHub)
```powershell
npm run build
node scripts/deploy-manual.mjs <appId> main     # requiere credenciales AWS en el entorno
```
Usa la API de Amplify `create-deployment` + subida de un zip + `start-deployment`.

## Credenciales y seguridad
- **Nunca** subas llaves AWS al repo ni a secretos de GitHub de los participantes. Las llaves del instructor se usan solo en su máquina.
- Para CI/CD con GitHub Actions en vez de la integración nativa, usa **OIDC** (rol IAM con confianza en GitHub) en lugar de llaves de larga duración.
- Rota o elimina la llave del usuario IAM al terminar el workshop. Mejor: un usuario con permisos solo de Amplify.

## Qué se despliega
| Ruta | Contenido |
|---|---|
| `/` | Portal del workshop + muro de participantes |
| `/slides/` | Presentaciones de las 3 sesiones (`F` pantalla completa, `Ctrl+P` → PDF) |
| `/participants.json` | Datos del muro (generados en cada build) |
| `/build-info.json` | Commit, rama y hora del build |

## Si el build falla
Casi siempre es una ficha inválida: el build ejecuta `validate-participants` y se detiene con el motivo.
Eso **es deseado**: un PR roto no debe desplegarse.

## Estado actual del despliegue
- App Amplify: `workshop-claude-code-ia` · id `d34jy34q9pj877` · región `us-east-2` · rama `main`
- URL: https://main.d34jy34q9pj877.amplifyapp.com
- Se desplegó **manualmente** (Opción B). Para que cada merge despliegue solo, conecta GitHub (Opción A) desde la consola:
  *App → Hosting → Connect repository*. Amplify tomará `amplify.yml` y reemplazará el despliegue manual.
- Nota: la app `workshop-claude-code-ia.amplify.app` que existía antes no era visible con las credenciales del usuario IAM
  `wokshop-onsec` (probablemente vive en otra cuenta); por eso se creó esta nueva.

> Actualización: la app Amplify original (conectada a GitHub) fue eliminada; la app `d34jy34q9pj877` es de despliegue manual.
> Pendiente: crear la app conectada a GitHub desde la consola nueva de Amplify (ver Opción A).
