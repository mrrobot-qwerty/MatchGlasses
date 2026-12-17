# Prompt para tu asistente de código

Abre tu asistente de código (GitHub Copilot en modo agente, Claude Code, Codex u otro) dentro de tu proyecto. Antes: guarda la ficha que te hizo el chat (PROMPT_FICHA.md) en un archivo llamado FICHA.md en la raíz de tu proyecto. Luego copia TODO el bloque de abajo y pégalo en el chat de tu asistente. No pegues la ficha: el asistente la lee de FICHA.md.

````
Lee AGENTS.md y respeta sus reglas.

Tengo una plantilla de agente de Supabase en supabase/functions/agente/index.ts (con supabase/functions/_shared/core.ts). La ficha de MI agente está en el archivo FICHA.md (raíz del proyecto). Léelo completo primero; si no existe, detente y avísame. Haz esto, en orden, y explica cada paso en una o dos líneas:

1. En supabase/functions/agente/index.ts cambia SOLO dos cosas:
   a) la constante SISTEMA: usa las "Instrucciones del sistema" de FICHA.md.
   b) la lista `herramientas`: reemplaza las de ejemplo por las de FICHA.md, ni más ni menos. Prefiere herramientas con filtros opcionales como parámetros en vez de una por pregunta; las que escriben datos llevan `riesgosa: true`. Usa SOLO las tablas y columnas de la ficha. No toques core.ts ni el resto del archivo.
2. Si mi app tiene pantallas web: usa plantilla-agente/App_boton_ejemplo.jsx como MOLDE (está escrito en React; si mi app usa otro framework, dime cuál es o detéctalo, y adapta la misma idea) para crear una sección de chat en mi app: caja de texto, botón, respuesta, detalle de herramientas usadas y botón Confirmar para las acciones que escriben, con el estilo de mi app. ANTES de agregarlo, pregúntame en qué pantalla lo quiero; si no sé, crea una pantalla o sección nueva llamada "Asistente". No modifiques ninguna otra pantalla salvo lo mínimo para mostrar el chat. Instala @supabase/supabase-js si falta. Toda llamada a supabase-js lleva await y revisa el error. Si falta, crea el archivo de variables de mi framework (en Vite es .env.local con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY) SIN valores: yo los pongo. Asegúrate de que ese archivo esté en .gitignore.
3. Dame los comandos exactos de despliegue (npx supabase login, link --project-ref, secrets set, functions deploy agente --use-api) con un "para qué" de una línea cada uno. Para secrets set usa EXACTAMENTE estos valores, sin inventar otros: LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/ LLM_MODEL=gemini-3.5-flash-lite LLM_AUTH=bearer LLM_API_KEY=TU_CLAVE (esa la escribo yo en mi terminal). Déjalos como texto: NO los ejecutes y NO me pidas la clave.
4. Dame las 3 pruebas para verificar con la traza: una pregunta con datos, una fuera de tema y una acción que escribe.

REGLAS: no escribas ninguna clave en archivos; no crees ni modifiques tablas, políticas ni datos (si hace falta algo así, dime el SQL y espera mi aprobación); no uses Docker; no inventes tablas ni columnas que no estén en la ficha; antes de terminar, muéstrame un resumen de los archivos que cambiaste.

````
