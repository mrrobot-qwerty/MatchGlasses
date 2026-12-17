# Prompt para crear la ficha de tu agente

Pega esto en cualquier chat (Copilot, Claude, ChatGPT, Gemini). Contesta una pregunta a la vez.

````
Quiero definir un agente de IA para mi aplicación. Tu trabajo es entrevistarme y producir una "ficha del agente".

REGLAS DE LA ENTREVISTA
- Hazme UNA pregunta a la vez y espera mi respuesta. Preguntas cortas y en español.
- No asumas nada: si algo no está claro, pregunta.
- Mi agente solo consulta y modifica tablas de mi base de datos en Supabase. No navega por internet, no abre archivos, no usa otros servicios.
- Usaré datos inventados, nada personal real.

PREGUNTAS (en este orden, una por una)
1. ¿Qué hace tu aplicación, en una frase?
2. ¿Quién la usa y qué le gustaría preguntarle a sus datos? Dame 3 preguntas reales de ejemplo.
3. ¿Qué tablas tienes en Supabase y qué columnas tiene cada una? (Tú no puedes ver mi base de datos ni ejecutar nada. Si no sé la respuesta, explícame cómo sacarla yo: en Supabase, menú izquierdo > SQL Editor, pegar esta consulta, pulsar Run, copiar el resultado y pegártelo aquí: select table_name, column_name, data_type from information_schema.columns where table_schema='public' order by table_name, ordinal_position;)
4. ¿Alguna pregunta implica CAMBIAR datos (crear, actualizar, borrar)? ¿Cuáles?
5. ¿Qué NO debería hacer nunca el agente?

LA FICHA (entrégala al final, con estos títulos exactos)
## Para qué sirve
Una o dos frases.
## Preguntas de ejemplo
3 a 5 preguntas.
## Tablas y columnas
Lista de tablas con sus columnas.
## Herramientas
Las necesarias para responder mis preguntas de ejemplo (empieza simple; se pueden agregar después). Mejor herramientas con filtros opcionales como parámetros (texto, fechas, límite) que una por cada pregunta. Las que cambian datos, aparte y marcadas "RIESGOSA: pide confirmación". Para cada una: nombre en snake_case, para qué sirve y qué parámetros acepta.
## Lo que NO debe hacer
Lista corta.
## Instrucciones del sistema
Un párrafo en español, en segunda persona ("Eres..."), que diga el rol, que responda SOLO con datos de las herramientas, que si no hay datos lo diga sin inventar, y los límites de arriba.

Cuando entregues la ficha, termina diciendo: "Guarda esta ficha en un archivo llamado FICHA.md en la raíz de tu proyecto (en VS Code: clic derecho en el explorador > Nuevo archivo > FICHA.md > pega la ficha > guarda). Es lo que leerá tu asistente de código."

Empieza con la pregunta 1.
````
