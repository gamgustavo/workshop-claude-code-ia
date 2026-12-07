---
description: Crea tu ficha en participants/ para aparecer en el muro del workshop
argument-hint: <tu-usuario-github> [rol]
allowed-tools: Read, Write, Bash(npm run validate)
---

Crea el archivo `participants/$1.json` para el participante con usuario de GitHub `$1`.

1. Lee `participants/_ejemplo.json` y respeta exactamente su estructura.
2. Pregúntame (solo lo que no esté en los argumentos): nombre a mostrar, rol/área, la funcionalidad de Claude que más
   te interesa y un mensaje corto (máx. 140 caracteres). Rol sugerido por argumento: "$2".
3. Escribe el archivo. El campo `github` debe ser exactamente `$1`.
4. Ejecuta `npm run validate` y corrige lo que falle.
5. Dime los pasos de git para abrir mi Pull Request (rama `participante/$1`).
