---
description: Revisa mis cambios antes de abrir el PR (reglas del workshop)
allowed-tools: Bash(git diff:*), Bash(git status), Bash(npm run validate), Bash(npm run build)
---

Revisa los cambios actuales (`git status` y `git diff`) contra las reglas de `CLAUDE.md`:

- ¿Solo toqué mi `participants/<usuario>.json` (u otros archivos que el ejercicio me pedía)?
- ¿Hay secretos, llaves o `.env` en el diff? (bloqueante)
- ¿`npm run validate` y `npm run build` pasan?
- ¿Agregué dependencias sin justificar?

Responde con una lista ✅/❌ y, si hay ❌, propón el arreglo concreto. No hagas commit.
