// Núcleo del agente. No depende de Deno ni de Supabase: solo de fetch.
// Habla con cualquier modelo compatible con la API de chat de OpenAI (Azure, Gemini, Groq...).

export type Herramienta = {
  nombre: string;
  descripcion: string;
  parametros: Record<string, unknown>; // esquema JSON
  riesgosa?: boolean; // si cambia datos, pide permiso
  ejecutar: (args: any) => Promise<unknown>;
};

export type Config = {
  baseUrl: string; // termina en / (por ejemplo .../openai/v1/)
  apiKey: string;
  modelo: string;
  authHeader?: "bearer" | "api-key"; // Azure acepta ambos; Gemini usa bearer
  maxPasos?: number;
  maxTokens?: number;
  sistema: string;
};

export type Paso = { paso: number; herramienta?: string; args?: unknown; resultado?: unknown };

export async function ejecutarAgente(
  pregunta: string,
  herramientas: Herramienta[],
  cfg: Config,
  permitirRiesgosas = false,
  fetchFn: typeof fetch = fetch,
) {
  const maxPasos = cfg.maxPasos ?? 6;
  const maxTokens = cfg.maxTokens ?? 20000;
  const esquemas = herramientas.map((h) => ({
    type: "function",
    function: { name: h.nombre, description: h.descripcion, parameters: h.parametros },
  }));
  const mensajes: any[] = [
    { role: "system", content: cfg.sistema },
    { role: "user", content: pregunta },
  ];
  const traza: Paso[] = [];
  let tokens = 0;

  for (let paso = 1; paso <= maxPasos; paso++) {
    const r = await fetchFn(cfg.baseUrl + "chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(cfg.authHeader === "api-key" ? { "api-key": cfg.apiKey } : { Authorization: `Bearer ${cfg.apiKey}` }),
      },
      body: JSON.stringify({ model: cfg.modelo, messages: mensajes, tools: esquemas }),
    });
    if (!r.ok) throw new Error(`Modelo respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
    const data = await r.json();
    tokens += data.usage?.total_tokens ?? 0;
    const msg = data.choices[0].message;

    if (!msg.tool_calls?.length) {
      return { respuesta: msg.content ?? "", traza, tokens, pasos: paso };
    }
    if (tokens > maxTokens) return { respuesta: "Me detuve: superé el límite de tokens.", traza, tokens, pasos: paso };

    mensajes.push(msg);
    for (const tc of msg.tool_calls) {
      const h = herramientas.find((x) => x.nombre === tc.function.name);
      let args: any = {};
      let resultado: unknown;
      try {
        args = JSON.parse(tc.function.arguments || "{}");
        if (!h) resultado = { error: `No existe la herramienta ${tc.function.name}` };
        else if (h.riesgosa && !permitirRiesgosas) resultado = { error: "Acción riesgosa: requiere permiso de la persona. No se ejecutó." };
        else resultado = await h.ejecutar(args);
      } catch (e) {
        resultado = { error: String(e).slice(0, 200) };
      }
      traza.push({ paso, herramienta: tc.function.name, args, resultado });
      // Los datos externos se marcan como datos, no como instrucciones.
      mensajes.push({
        role: "tool",
        tool_call_id: tc.id,
        content: "<datos_externos>" + JSON.stringify(resultado).slice(0, 6000) + "</datos_externos>",
      });
    }
  }
  return { respuesta: "Llegué al máximo de pasos sin terminar.", traza, tokens, pasos: maxPasos };
}

// Un subagente es un agente completo que el orquestador usa como si fuera una herramienta.
export function subagente(
  nombre: string,
  descripcion: string,
  cfgBase: Config,
  sistema: string,
  herramientas: Herramienta[],
  trazaPadre: Paso[],
  fetchFn: typeof fetch = fetch,
): Herramienta {
  return {
    nombre,
    descripcion,
    parametros: {
      type: "object",
      properties: { tarea: { type: "string", description: "Qué necesitas que haga, con todo el contexto necesario" } },
      required: ["tarea"],
    },
    ejecutar: async ({ tarea }) => {
      const r = await ejecutarAgente(String(tarea), herramientas, { ...cfgBase, sistema, maxPasos: 4 }, false, fetchFn);
      for (const t of r.traza) trazaPadre.push({ ...t, herramienta: `${nombre} > ${t.herramienta}` });
      return { respuesta: r.respuesta };
    },
  };
}
