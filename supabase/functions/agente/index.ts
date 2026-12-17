import { createClient } from "npm:@supabase/supabase-js@2";
import { ejecutarAgente, type Herramienta } from "../_shared/core.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const bucket = "consultation-photos";
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const tiposGafa = ["oftalmica", "sol", "descanso"];
const lineas = ["masculina", "femenina", "neutra"];

const SISTEMA =
  "Eres el asesor óptico de MatchGlasses. Recomienda solo monturas devueltas por buscar_monturas. " +
  "Usa la foto analizada, los rasgos estructurados y la fórmula; no inventes datos ni disponibilidad. " +
  "Devuelve únicamente JSON válido con la forma " +
  '{"recomendaciones":[{"frame_id":"uuid","aesthetic_score":0,"functional_score":0,"motivo_recomendacion":"..."}]}. ' +
  "Incluye como máximo tres opciones reales y distintas, ordenadas de mejor a peor. " +
  "Si no hay opciones adecuadas, devuelve una lista vacía. No modifiques fórmulas ni hagas diagnósticos médicos.";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredString(value: unknown, name: string): string {
  if (typeof value !== "string" || !value.trim()) throw new Error(`Falta '${name}'`);
  return value.trim();
}

function parseJsonContent(content: unknown): JsonRecord {
  const text = typeof content === "string"
    ? content
    : Array.isArray(content)
    ? content.map((part) => isRecord(part) && typeof part.text === "string" ? part.text : "").join("")
    : "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("El modelo no devolvió un objeto JSON válido");
  const parsed: unknown = JSON.parse(text.slice(start, end + 1));
  if (!isRecord(parsed)) throw new Error("La respuesta del modelo no tiene el formato esperado");
  return parsed;
}

function debugPreview(value: unknown): string {
  const text = typeof value === "string" ? value : JSON.stringify(value) ?? String(value);
  return text.slice(0, 4000);
}

function sanitizeAnalysis(value: unknown): JsonRecord {
  if (!isRecord(value)) throw new Error("El análisis visual no tiene el formato esperado");
  const stringValue = (key: string) =>
    typeof value[key] === "string" ? value[key].trim().slice(0, 160) : "";
  const rostro = stringValue("forma_rostro");
  const colorimetria = stringValue("colorimetria");
  return {
    persona_detectada: value.persona_detectada === true,
    rostro_visible: value.rostro_visible === true,
    forma_rostro: ["ovalado", "redondo", "cuadrado", "diamante", "indeterminado"].includes(rostro)
      ? rostro
      : "indeterminado",
    color_ojos: stringValue("color_ojos") || "indeterminado",
    colorimetria: ["calida", "fria", "neutra", "indeterminada"].includes(colorimetria)
      ? colorimetria
      : "indeterminada",
    corte_cabello: stringValue("corte_cabello") || "indeterminado",
    estilo_vestimenta: stringValue("estilo_vestimenta") || "no evaluado",
    observaciones: stringValue("observaciones"),
  };
}

function parseDiopter(value: unknown): number {
  if (typeof value !== "string" && typeof value !== "number") return 0;
  const number = Number.parseFloat(String(value).replace(",", ".").replace(/[^0-9.+-]/g, ""));
  return Number.isFinite(number) ? Math.abs(number) : 0;
}

function hasHighPrescription(value: unknown): boolean {
  if (!isRecord(value) || value.skip === true) return false;
  const od = parseDiopter(value.odSph) + parseDiopter(value.odCyl) * 0.5;
  const oi = parseDiopter(value.oiSph) + parseDiopter(value.oiCyl) * 0.5;
  return Math.max(od, oi) >= 3.5;
}

function mapType(value: unknown): string | null {
  if (value === "formula" || value === "oftalmica") return "oftalmica";
  if (value === "sol" || value === "descanso") return value;
  return null;
}

function mapLine(value: unknown): string | null {
  if (value === "unisex") return "neutra";
  return typeof value === "string" && lineas.includes(value) ? value : null;
}

function getSnapshot(estado: unknown): JsonRecord {
  if (!isRecord(estado) || !isRecord(estado.snapshot)) return {};
  const { photoDataUrl: _photoDataUrl, ...snapshot } = estado.snapshot;
  return snapshot;
}

async function callModel(
  baseUrl: string,
  apiKey: string,
  authHeader: string,
  modelo: string,
  messages: unknown[],
  onOutput?: (output: unknown) => void,
): Promise<JsonRecord> {
  const response = await fetch(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      [authHeader === "api-key" ? "api-key" : "Authorization"]:
        authHeader === "api-key" ? apiKey : `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: modelo,
      messages,
      response_format: { type: "json_object" },
      temperature: 0.2,
    }),
  });
  if (!response.ok) {
    throw new Error(`Gemini respondió ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  const result: unknown = await response.json();
  if (!isRecord(result) || !Array.isArray(result.choices) || !isRecord(result.choices[0])) {
    throw new Error("Gemini devolvió una respuesta inesperada");
  }
  const message = result.choices[0].message;
  if (!isRecord(message)) throw new Error("Gemini no devolvió contenido");
  onOutput?.(message.content);
  return parseJsonContent(message.content);
}

function score(value: unknown, field: string): number {
  if ((typeof value !== "number" && typeof value !== "string") || String(value).trim() === "") {
    throw new Error(`Falta una puntuación válida: ${field}`);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`Falta una puntuación válida: ${field}`);
  return Math.max(0, Math.min(100, Math.round(parsed)));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método no permitido" }), {
      status: 405,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }

  let debugEnabled = false;
  let debugDetails: JsonRecord | null = null;

  try {
    const body: unknown = await req.json();
    if (!isRecord(body)) throw new Error("El cuerpo de la solicitud no es válido");

    const auth = req.headers.get("Authorization") ?? "";
    if (!auth.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Inicia sesión para usar el agente" }), {
        status: 401,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY") ?? req.headers.get("apikey");
    if (!supabaseUrl || !supabaseKey) throw new Error("Falta la configuración de Supabase en el servidor");

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: auth } },
    });
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: "La sesión no es válida" }), {
        status: 401,
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }
    debugEnabled =
      body.debug === true &&
      Deno.env.get("AGENT_DEBUG_USER_ID") === userData.user.id;

    const accion = requiredString(body.accion, "accion");
    const consultaId = requiredString(body.consulta_id, "consulta_id");
    if (!uuidPattern.test(consultaId)) throw new Error("'consulta_id' debe ser un UUID");

    const { data: consulta, error: consultaError } = await supabase
      .from("consultas")
      .select("id,usuario_id,optometra_id,foto_url,paso_actual,tipo_gafa,filtro_linea,formula,analisis_facial,estado")
      .eq("id", consultaId)
      .maybeSingle();
    if (consultaError) throw new Error(`No se pudo leer la consulta: ${consultaError.message}`);
    if (!consulta) throw new Error("No tienes permiso para acceder a esta consulta");

    if (accion === "analizar_foto") {
      if (body.consentimiento_foto !== true) {
        throw new Error("Se requiere consentimiento explícito para analizar la foto");
      }
      if (!consulta.foto_url || typeof consulta.foto_url !== "string") {
        throw new Error("Esta consulta no tiene una foto guardada en el almacenamiento privado");
      }

      if (debugEnabled) debugDetails = { stage: "creating_signed_photo_url" };
      const { data: signedPhoto, error: signedPhotoError } = await supabase.storage
        .from(bucket)
        .createSignedUrl(consulta.foto_url, 300);
      if (signedPhotoError) throw new Error(`No se pudo abrir la foto privada: ${signedPhotoError.message}`);

      const baseUrl = Deno.env.get("LLM_BASE_URL");
      const apiKey = Deno.env.get("LLM_API_KEY");
      const modelo = Deno.env.get("LLM_MODEL");
      const authHeader = Deno.env.get("LLM_AUTH") ?? "bearer";
      if (!baseUrl || !apiKey || !modelo) throw new Error("Falta configurar Gemini en los secretos de Supabase");
      if (authHeader !== "bearer" && authHeader !== "api-key") {
        throw new Error("LLM_AUTH debe ser 'bearer' o 'api-key'");
      }

      let rawModelOutput: string | null = null;
      if (debugEnabled) debugDetails = { stage: "calling_gemini" };
      const vision = await callModel(baseUrl, apiKey, authHeader, modelo, [
        {
          role: "system",
          content:
            "Primero determina si hay una persona y si su rostro humano está claramente visible. " +
            "Devuelve persona_detectada y rostro_visible como booleanos. Si no hay persona, usa persona_detectada=false y rostro_visible=false. " +
            "Si hay persona pero no se distingue su rostro, usa persona_detectada=true y rostro_visible=false. " +
            "No continúes con rasgos faciales si rostro_visible=false. Analiza solo rasgos visuales útiles para asesoría óptica; " +
            "no identifiques a la persona ni infieras datos sensibles. Si un rasgo no se distingue, usa 'indeterminado'. " +
            "Devuelve JSON con persona_detectada, rostro_visible, forma_rostro " +
            "(ovalado, redondo, cuadrado, diamante o indeterminado), color_ojos, colorimetria " +
            "(calida, fria, neutra o indeterminada), corte_cabello, estilo_vestimenta y observaciones.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analiza esta foto para recomendar monturas. No emitas diagnósticos médicos." },
            { type: "image_url", image_url: { url: signedPhoto.signedUrl } },
          ],
        },
      ], (output) => {
        if (!debugEnabled) return;
        rawModelOutput = debugPreview(output);
        debugDetails = { stage: "model_response_received", model_output: rawModelOutput };
      });
      if (debugEnabled) {
        debugDetails = {
          stage: "validating_person_and_face",
          model_output: rawModelOutput,
          persona_detectada: vision.persona_detectada ?? null,
          rostro_visible: vision.rostro_visible ?? null,
        };
      }
      if (
        typeof vision.persona_detectada !== "boolean" ||
        typeof vision.rostro_visible !== "boolean"
      ) {
        throw new Error("El modelo no pudo validar si la foto muestra una persona con el rostro visible. Prueba con otra foto.");
      }
      if (vision.persona_detectada !== true) {
        throw new Error("No se detectó una persona en la foto. Usa una imagen donde aparezca quien recibirá la asesoría.");
      }
      if (vision.rostro_visible !== true) {
        throw new Error("Se detectó una persona, pero no se distingue su rostro. Prueba con una foto frontal, clara y bien iluminada.");
      }
      const analisis = sanitizeAnalysis(vision);
      if (debugEnabled) {
        debugDetails = {
          stage: "saving_analysis",
          model_output: rawModelOutput,
          normalized_analysis: analisis,
        };
      }
      const { error: analysisError } = await supabase
        .from("consultas")
        .update({ analisis_facial: analisis })
        .eq("id", consultaId);
      if (analysisError) throw new Error(`No se pudo guardar el análisis facial: ${analysisError.message}`);

      return new Response(JSON.stringify({
        analisis_facial: analisis,
        ...(debugEnabled
          ? {
            debug: {
              stage: "complete",
              model_output: rawModelOutput,
              normalized_analysis: analisis,
            },
          }
          : {}),
      }), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    if (accion === "recomendar") {
      if (!isRecord(consulta.analisis_facial) || Object.keys(consulta.analisis_facial).length === 0) {
        throw new Error("Analiza y confirma primero la foto en el paso de diagnóstico");
      }
      if (
        consulta.analisis_facial.persona_detectada !== true ||
        consulta.analisis_facial.rostro_visible !== true
      ) {
        throw new Error("El análisis guardado no confirma un rostro visible. Vuelve a analizar una foto adecuada en el paso de diagnóstico.");
      }
      const analisis = sanitizeAnalysis(consulta.analisis_facial);
      const baseUrl = Deno.env.get("LLM_BASE_URL");
      const apiKey = Deno.env.get("LLM_API_KEY");
      const modelo = Deno.env.get("LLM_MODEL");
      const authHeader = Deno.env.get("LLM_AUTH") ?? "bearer";
      if (!baseUrl || !apiKey || !modelo) throw new Error("Falta configurar Gemini en los secretos de Supabase");
      if (authHeader !== "bearer" && authHeader !== "api-key") {
        throw new Error("LLM_AUTH debe ser 'bearer' o 'api-key'");
      }

      const snapshot = getSnapshot(consulta.estado);
      const tipoGafa = mapType(consulta.tipo_gafa ?? snapshot.tipo);
      if (!tipoGafa) throw new Error("El tipo de gafas de la consulta no es válido");
      const formulaAlta = hasHighPrescription(consulta.formula);
      const lineaConsulta = mapLine(consulta.filtro_linea ?? snapshot.linea);

      const buscarMonturas: Herramienta = {
        nombre: "buscar_monturas",
        descripcion:
          "Consulta monturas reales disponibles de distribuidores activos, filtrando por tipo, línea y compatibilidad con fórmula alta.",
        parametros: {
          type: "object",
          properties: {
            tipo_gafa: { type: "string", enum: tiposGafa },
            linea: { type: "string", enum: lineas },
            formula_alta: { type: "boolean" },
          },
        },
        ejecutar: async (args) => {
          let query = supabase
            .from("monturas")
            .select(
              "id,referencia,nombre,linea,tipo_gafa,estilo,material,color,forma_montura,apto_formula_alta,precio,imagen_url,imagen_referencia_url,distribuidor:distribuidores!inner(nombre_comercial,ciudad,activo)",
            )
            .eq("disponible", true)
            .eq("distribuidores.activo", true)
            .eq("tipo_gafa", tipoGafa);

          const lineaSolicitada = lineaConsulta ?? mapLine(args.linea);
          if (lineaSolicitada) {
            query = query.or(`linea.eq.${lineaSolicitada},linea.eq.neutra`);
          }
          if (formulaAlta || args.formula_alta === true) {
            query = query.eq("apto_formula_alta", true);
          }

          const { data, error } = await query.order("precio", { ascending: true }).limit(50);
          if (error) throw new Error(`No se pudo consultar el catálogo: ${error.message}`);
          return data ?? [];
        },
      };

      const pregunta = JSON.stringify({
        analisis_facial: analisis,
        rasgos_confirmados: {
          forma_rostro: isRecord(snapshot.traits) ? snapshot.traits.rostro : null,
          colorimetria: isRecord(snapshot.traits) ? snapshot.traits.colorimetria : null,
          corte_cabello: isRecord(snapshot.traits) ? snapshot.traits.cabelloConfirmed : null,
          puente_nasal: isRecord(snapshot.traits) ? snapshot.traits.puente : null,
        },
        formula: consulta.formula,
        tipo_gafa: tipoGafa,
        filtro_linea: lineaConsulta,
        preferencias: {
          estilos: snapshot.preferencias,
          linea: snapshot.linea,
          tamano: snapshot.tamano,
        },
        tarea: "Llama buscar_monturas y selecciona hasta tres opciones compatibles. Devuelve solo el JSON indicado por las instrucciones del sistema.",
      });
      const resultado = await ejecutarAgente(
        pregunta,
        [buscarMonturas],
        {
          baseUrl,
          apiKey,
          modelo,
          authHeader,
          sistema: SISTEMA,
        },
        false,
      );

      const catalogo = new Map<string, JsonRecord>();
      for (const paso of resultado.traza) {
        if (paso.herramienta !== "buscar_monturas" || !Array.isArray(paso.resultado)) continue;
        for (const fila of paso.resultado) {
          if (isRecord(fila) && typeof fila.id === "string") catalogo.set(fila.id, fila);
        }
      }
      const respuesta = parseJsonContent(resultado.respuesta);
      if (!Array.isArray(respuesta.recomendaciones)) {
        throw new Error("Gemini no devolvió una lista de recomendaciones");
      }

      const recomendaciones = respuesta.recomendaciones.slice(0, 3).map((value) => {
        if (!isRecord(value) || typeof value.frame_id !== "string" || !catalogo.has(value.frame_id)) {
          throw new Error("El modelo devolvió una montura que no aparece en el catálogo disponible");
        }
        const motivo = typeof value.motivo_recomendacion === "string"
          ? value.motivo_recomendacion.trim().slice(0, 1000)
          : "";
        if (!motivo) throw new Error("Falta el motivo de una recomendación");
        return {
          ...catalogo.get(value.frame_id),
          frame_id: value.frame_id,
          aesthetic_score: score(value.aesthetic_score, "aesthetic_score"),
          functional_score: score(value.functional_score, "functional_score"),
          motivo_recomendacion: motivo,
        };
      });
      if (new Set(recomendaciones.map((item) => item.frame_id)).size !== recomendaciones.length) {
        throw new Error("El modelo repitió una montura en el Top 3");
      }

      return new Response(JSON.stringify({
        analisis_facial: analisis,
        recomendaciones,
        traza: resultado.traza,
        requiere_confirmacion: true,
      }), { headers: { ...cors, "Content-Type": "application/json" } });
    }

    if (accion === "guardar_recomendaciones") {
      if (body.confirmar !== true) throw new Error("Confirma el guardado en la app antes de continuar");
      if (!Array.isArray(body.recomendaciones) || body.recomendaciones.length < 1 || body.recomendaciones.length > 3) {
        throw new Error("Debes confirmar entre una y tres recomendaciones");
      }
      const ids = body.recomendaciones.map((item) => {
        if (!isRecord(item) || typeof item.frame_id !== "string" || !uuidPattern.test(item.frame_id)) {
          throw new Error("Una recomendación contiene un ID de montura no válido");
        }
        return item.frame_id;
      });
      if (new Set(ids).size !== ids.length) throw new Error("Las recomendaciones deben ser distintas");

      const { data: frames, error: framesError } = await supabase
        .from("monturas")
        .select("id")
        .in("id", ids)
        .eq("disponible", true);
      if (framesError) throw new Error(`No se pudieron validar las monturas: ${framesError.message}`);
      if ((frames ?? []).length !== ids.length) {
        throw new Error("Una o más monturas ya no están disponibles");
      }

      const filas = body.recomendaciones.map((item, index) => {
        if (!isRecord(item)) throw new Error("Una recomendación no es válida");
        const motivo = requiredString(item.motivo_recomendacion, "motivo_recomendacion").slice(0, 1000);
        return {
          consulta_id: consultaId,
          usuario_id: consulta.usuario_id,
          frame_id: ids[index],
          ranking: index + 1,
          aesthetic_score: score(item.aesthetic_score, "aesthetic_score"),
          functional_score: score(item.functional_score, "functional_score"),
          favorita: false,
          datos: { motivo_recomendacion: motivo },
        };
      });

      const { data: existing, error: existingError } = await supabase
        .from("recomendaciones")
        .select("id")
        .eq("consulta_id", consultaId);
      if (existingError) throw new Error(`No se pudieron comprobar las recomendaciones existentes: ${existingError.message}`);
      if (existing?.length) throw new Error("Esta consulta ya tiene recomendaciones guardadas; no se duplicaron.");

      const { data, error } = await supabase
        .from("recomendaciones")
        .insert(filas)
        .select("id,frame_id,ranking");
      if (error) throw new Error(`No se pudieron guardar las recomendaciones: ${error.message}`);

      return new Response(JSON.stringify({ guardadas: data ?? [] }), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    if (accion === "guardar_eleccion_final") {
      if (body.confirmar !== true) throw new Error("Confirma la elección en la app antes de continuar");
      const frameId = requiredString(body.frame_id, "frame_id");
      if (!uuidPattern.test(frameId)) throw new Error("'frame_id' debe ser un UUID");

      const { data: frame, error: frameError } = await supabase
        .from("monturas")
        .select("id")
        .eq("id", frameId)
        .eq("disponible", true)
        .maybeSingle();
      if (frameError) throw new Error(`No se pudo validar la montura: ${frameError.message}`);
      if (!frame) throw new Error("La montura ya no está disponible");

      const { data, error } = await supabase
        .from("consultas")
        .update({ selected_frame_id: frameId })
        .eq("id", consultaId)
        .select("id,selected_frame_id")
        .maybeSingle();
      if (error) throw new Error(`No se pudo guardar la elección: ${error.message}`);
      if (!data) throw new Error("No tienes permiso para actualizar esta consulta");
      return new Response(JSON.stringify({ eleccion: data }), {
        headers: { ...cors, "Content-Type": "application/json" },
      });
    }

    throw new Error("Acción no reconocida");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({
      error: message,
      ...(debugEnabled
        ? {
          debug: {
            ...(debugDetails ?? { stage: "request_failed" }),
            error: message,
          },
        }
        : {}),
    }), {
      status: 400,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  }
});
