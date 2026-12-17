# Tu agente en Supabase, paso a paso

## Qué vas a lograr
Que tu app tenga un chat donde la persona le pregunta algo a **tus datos** y un agente de IA responde, usando solo lo que hay en tus tablas de Supabase.

```
Tu app  ──pregunta──▶  Función "agente"  ──────▶  Gemini (el modelo de IA)
(lo que ve              (código en el servidor      │ "quiero buscar en la tabla X"
 el usuario)             de Supabase)  ◀────────────┘
                              │ consulta
                              ▼
                        Tus tablas de Supabase
```

**La idea clave:** el modelo de IA solo *pide* herramientas ("busca en esta tabla"). Tu función las ejecuta y decide qué se permite. Una herramienta es un pedazo de código que consulta una de tus tablas.

## Antes de empezar, ten esto listo
- [ ] VS Code abierto con **la carpeta de tu proyecto** (tu app).
- [ ] Node.js instalado (ya lo usas para correr tu app).
- [ ] Un proyecto en Supabase con **tus tablas ya creadas** y con algunos datos inventados.
- [ ] Una cuenta en Google AI Studio (aistudio.google.com).
- [ ] Un asistente de código en VS Code (GitHub Copilot, Claude Code, Codex u otro).
- [ ] Esta carpeta `plantilla-agente` descomprimida.

No necesitas Docker.

## Los datos que vas a usar (anótalos, pero no los pegues en chats)
| Dato | Dónde se saca | ¿Es secreto? |
|---|---|---|
| **project-ref** (un código de letras) | Supabase > Project Settings > General > *Reference ID* | No |
| **URL del proyecto** (`https://<project-ref>.supabase.co`) | Supabase > Project Settings > API | No |
| **Publishable key** (`sb_publishable_…`) | Supabase > Project Settings > API Keys | No, es pública |
| **Secret key** (`sb_secret_…`) | La misma pantalla | **Sí. No la copies ni la uses nunca.** |
| **Clave de Gemini** | aistudio.google.com > *Get API key* | **Sí.** Solo se escribe en la terminal (paso 8) |

---

# PARTE A · Preparar tu proyecto

## Paso 1 · Abre una terminal en la carpeta de tu proyecto
- **Qué haces:** en VS Code, menú *Terminal > New Terminal*.
- **Importante:** la terminal debe estar **dentro de la carpeta de tu proyecto**, no en una carpeta de arriba. Todos los comandos de esta guía se corren ahí. Si te equivocas de carpeta, los comandos fallan o crean cosas en el lugar equivocado.
- **Debes ver:** el nombre de tu carpeta en la línea de la terminal.

## Paso 2 · Crea la carpeta de Supabase
- **Comando:** `npx supabase init`
- **Para qué:** crea la carpeta `supabase` en tu proyecto. Ahí vivirá el código del agente.
- **Debes ver:** una carpeta nueva `supabase`. Si pregunta por ajustes de VS Code para Deno, responde `N`.

## Paso 3 · Copia la plantilla a tu proyecto
Copia estas cosas de `plantilla-agente` a tu proyecto:

| Copia esto | A este lugar de tu proyecto |
|---|---|
| carpeta `supabase/functions/_shared` | `supabase/functions/_shared` |
| carpeta `supabase/functions/agente` | `supabase/functions/agente` |
| `AGENTS.md`, `CLAUDE.md` y la carpeta `.github` | la raíz de tu proyecto |
| la carpeta `plantilla-agente` completa | la raíz de tu proyecto (tu asistente la lee de referencia) |

- **Si ya tenías cosas:** copia **sólo esas dos carpetas dentro** de tu `supabase/functions` (créala si no existe); **no reemplaces** tu carpeta `supabase` ni tus otras funciones. Si ya tienes `AGENTS.md`, `CLAUDE.md` o `.github`, no los sobrescribas: pídele a tu asistente que **agregue** las reglas al archivo que ya tienes.
- **Al descomprimir el zip:** debes ver `plantilla-agente/GUIA.md` directamente. Si ves una carpeta `plantilla-agente` dentro de otra `plantilla-agente`, saca la de adentro.
- **Para qué:** `_shared` es el motor del agente (no se toca). `agente` es el punto de entrada, que tu asistente adaptará. `AGENTS.md`, `CLAUDE.md` y `.github` son las reglas para tu asistente (cada asistente lee el suyo).
- **Debes ver:** `supabase/functions/agente/index.ts` y `supabase/functions/_shared/core.ts` dentro de tu proyecto.

---

# PARTE B · Definir tu agente

## Paso 4 · Crea la ficha de tu agente
- **Qué haces:** abre `PROMPT_FICHA.md`, copia el texto del recuadro y pégalo en un chat cualquiera (el de tu asistente, Claude, ChatGPT, Gemini…).
- **Qué pasa:** el chat te hace preguntas, **una a la vez**: qué hace tu app, qué querrías preguntarle a tus datos, qué tablas y columnas tienes. Si no sabes tus tablas, te dice cómo sacarlas (un SQL que pegas en Supabase > SQL Editor).
- **Debes obtener:** una **ficha**: un texto con *Para qué sirve*, *Preguntas de ejemplo*, *Tablas y columnas*, *Herramientas*, *Lo que NO debe hacer* e *Instrucciones del sistema*. **Guárdala como un archivo `FICHA.md` en la raíz de tu proyecto** (en VS Code: clic derecho en el explorador > Nuevo archivo > `FICHA.md` > pega la ficha > guarda). Tu asistente la leerá desde ahí en el paso 5.

## Paso 5 · Que tu asistente construya el agente
- **Qué haces:** abre tu asistente de código **en modo agente** dentro de tu proyecto. Abre `PROMPT_ESTUDIANTE.md`, copia el recuadro y pégalo. **No pegues la ficha:** el asistente la lee de `FICHA.md`. Si no existe, se detiene y te avisa.
- **Qué hace tu asistente:**
  1. Edita `supabase/functions/agente/index.ts`: pone tus instrucciones en `SISTEMA` y crea tus herramientas en la lista `herramientas` (una función por cada cosa que tu agente debe poder consultar o hacer).
  2. Crea el **chat dentro de tu app** (ver Paso 11). Te preguntará en qué pantalla lo quieres.
  3. Te da los comandos de los pasos 6 a 9 y las pruebas del paso 10. **No los ejecuta por ti.**
- **Qué haces tú después:** revisa lo que cambió. Solo deben haber cambiado `SISTEMA`, `herramientas` y lo del chat. Si tocó claves, tablas o `core.ts`, pídele que lo deshaga.

---

# PARTE C · Publicar tu agente

## Paso 6 · Entra con tu cuenta de Supabase
- **Comando:** `npx supabase login`
- **Para qué:** autoriza esta terminal con tu cuenta. Se abre el navegador; acepta.
- **Debes ver:** "You are now logged in".
- **Si falla:** si luego aparece `Access token not provided`, es que falta este paso.

## Paso 7 · Une tu carpeta con tu proyecto de Supabase
- **Comando:** `npx supabase link --project-ref TU_PROJECT_REF`
- **Para qué:** le dice a la terminal a qué proyecto de la nube subir el agente.
- **Cambia:** `TU_PROJECT_REF` por tu project-ref.
- **Debes ver:** "Finished supabase link". Si pide la contraseña de la base de datos, déjala en blanco con Enter.
- **Comprueba:** que exista la carpeta `supabase/.temp` **dentro de tu proyecto**. Si no existe, corriste el comando en otra carpeta: ve a la de tu proyecto y repítelo.

## Paso 8 · Guarda la clave de Gemini en el servidor
- **Comando (en una sola línea):**
  ```
  npx supabase secrets set LLM_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/ LLM_API_KEY=TU_CLAVE LLM_MODEL=gemini-3.5-flash-lite LLM_AUTH=bearer
  ```
- **Para qué:** guarda 4 datos **en el servidor de Supabase**, no en tus archivos. La función los lee al ejecutarse.
- **Cambia solo:** `TU_CLAVE` por tu clave de Gemini. Cópiala con el botón de copiar de AI Studio, sin espacios ni comillas. Lo demás déjalo igual.
- **Debes ver:** una pregunta de confirmación (`Set 4 secrets…? Yes`): acepta. Para comprobar: `npx supabase secrets list` muestra los 4 nombres (nunca el valor).
- **Si te equivocas en la clave:** repite el comando solo con `npx supabase secrets set LLM_API_KEY=LA_CLAVE_CORRECTA`. No hace falta volver a publicar.

## Paso 9 · Publica el agente
- **Comando:** `npx supabase functions deploy agente --use-api`
- **Para qué:** sube el código de la carpeta `supabase/functions/agente` a la nube. `--use-api` evita necesitar Docker.
- **Debes ver:** "Deployed Functions on project … : agente".
- **Importante:** cada vez que tu asistente cambie `index.ts`, hay que volver a publicar para que el cambio llegue al servidor.

---

# PARTE D · Probar y conectar

## Paso 10 · Prueba el agente sin tu app (con `curl`)
- **Para qué:** `curl` envía una pregunta a tu función directamente desde la terminal. Si funciona aquí, el servidor está bien y cualquier problema posterior es de tu app.
- **Comando (Windows, PowerShell)** — cambia las dos partes `TU_…` por tus datos reales, **en los dos lugares**:
  ```
  curl.exe -X POST "https://TU_PROJECT_REF.supabase.co/functions/v1/agente" -H "apikey: TU_PUBLISHABLE_KEY" -H "Authorization: Bearer TU_PUBLISHABLE_KEY" -H "Content-Type: application/json" -d "{\"pregunta\":\"Hola, ¿qué puedes hacer?\"}"
  ```
- **Debes ver:** un texto con `respuesta` (lo que dice el agente) y `traza` (qué herramientas usó).
- **Haz estas 3 pruebas cambiando la pregunta y mira siempre la `traza`:**
  1. Una pregunta que necesita tus datos → usó la herramienta y la tabla correctas.
  2. Una pregunta que no tiene nada que ver → dice que no sabe, no inventa.
  3. Una acción que escribe datos → **no** se ejecuta sola; la traza dice "requiere permiso".

## Paso 11 · Conecta el agente a tu app
**Qué significa "conectar":** tu agente ya vive en el servidor, en una dirección web. Tu app necesita (a) un **chat** donde el usuario escribe y ve la respuesta, y (b) **dos datos públicos** para saber a qué proyecto hablarle: la URL y la publishable key.

**Casi todo esto ya lo hizo tu asistente en el paso 5.** Tú solo haces esto:
1. **Pon tus dos datos** en el archivo de variables de tu app (el asistente lo creó **sin valores**). En una app hecha con Vite es el archivo `.env.local`:
   ```
   VITE_SUPABASE_URL=https://TU_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=TU_PUBLISHABLE_KEY
   ```
   Aquí solo van esos dos. **Nunca** la clave de Gemini ni la secret key.
2. **Reinicia tu app:** detén `npm run dev` (Ctrl+C) y vuelve a correrlo. Las variables nuevas solo se leen al arrancar.
3. **Abre el chat** en la pantalla que elegiste y repite las 3 pruebas del paso 10. Para ver qué hizo el agente, abre el detalle de herramientas que muestre tu chat (por ejemplo "Herramientas usadas").
4. **Cuando el agente quiere escribir datos** aparece un botón **Confirmar**: nada se escribe hasta que lo pulses.

**¿Y si mi app no usa React?** El chat que genera el asistente se adapta a tu framework. Dile cuál usas. La función es una dirección web normal (`https://TU_PROJECT_REF.supabase.co/functions/v1/agente`) y cualquier app puede llamarla con un POST.

**¿Y si trabajo sin asistente?** Copia `App_boton_ejemplo.jsx` a tu proyecto y úsalo como punto de partida (está escrito en React).

---

## Si algo falla
| Lo que ves | Causa probable y arreglo |
|---|---|
| `Access token not provided` | Falta el paso 6: `npx supabase login` |
| `Cannot find path …` o no existe `supabase/.temp` | Estás en la carpeta equivocada: ve a la de tu proyecto y repite `link` |
| `UNAUTHORIZED_INVALID_JWT_FORMAT` / "Invalid JWT" | En el `curl` quedó el texto de ejemplo o la clave está mal copiada. Pon tu publishable key real en `apikey` **y** en `Authorization: Bearer` |
| `Invalid Auth key` (viene de Gemini) | La clave de Gemini guardada está mal (ejemplo real: una letra de más al final, o quedó `TU_CLAVE`). Repite `secrets set LLM_API_KEY=…` con la clave copiada del botón de AI Studio |
| `404` del modelo | `LLM_MODEL` mal escrito, o `LLM_BASE_URL` sin la `/` final |
| `429` | Se acabó la cuota gratuita de Gemini por ahora; espera un minuto |
| "Edge Function returned a non-2xx status code" | Error genérico. El motivo real está en Supabase > Edge Functions > `agente` > **Logs** |
| El agente dice que no hay datos | Falta una política de lectura (RLS) en la tabla, o la tabla está vacía |
| `relation … does not exist` | La tabla no existe o se llama distinto |
| Nada se guarda en la base y no hay error | Falta `await` en la llamada a supabase-js (sin `await` no se envía) |
| Cambié `index.ts` y nada cambió | Falta volver a publicar (paso 9) |
| El proyecto no responde | Los proyectos gratis de Supabase se pausan tras ~7 días sin uso: en el panel pulsa *Restore* |

## Reglas que no se rompen
- La clave de Gemini solo vive en el servidor (paso 8). Nunca en archivos, en tu app ni en un chat.
- Tu app solo llama a la función `agente`, nunca directamente a Gemini.
- Usa datos inventados y no sensibles: el nivel gratuito de Gemini puede usar lo que envías para mejorar sus productos.
- No cambies tablas ni datos sin revisarlo antes.
