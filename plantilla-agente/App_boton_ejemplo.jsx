// Componente React mínimo. La app solo manda la pregunta; no ve ninguna clave del modelo.
// Requiere:  npm install @supabase/supabase-js   y un .env.local con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

// Estas dos son públicas por diseño. NUNCA pongas aquí la clave del modelo (Gemini) ni la service_role.
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);

export default function ChatAgente() {
  const [pregunta, setPregunta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [traza, setTraza] = useState([]);
  const [cargando, setCargando] = useState(false);

  // El agente pidió una acción que escribe y el código la frenó: hay que pedir permiso.
  const pendiente = traza.find((t) => String(t.resultado?.error || "").includes("requiere permiso"));

  async function preguntar(confirmar = false) {
    setCargando(true); setRespuesta(""); setTraza([]);
    const { data, error } = await supabase.functions.invoke("agente", { body: { pregunta, confirmar } });
    if (error) setRespuesta("Error: " + error.message);
    else if (data?.error) setRespuesta("Error: " + data.error);
    else { setRespuesta(data.respuesta); setTraza(data.traza || []); }
    setCargando(false);
  }

  return (
    <div>
      <input value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder="Pregúntale a tus datos" />
      <button onClick={() => preguntar(false)} disabled={cargando || !pregunta}>{cargando ? "Pensando..." : "Preguntar"}</button>
      <p>{respuesta}</p>
      {pendiente && (
        <div>
          <p>El agente quiere ejecutar <b>{pendiente.herramienta}</b> con {JSON.stringify(pendiente.args)}. ¿Lo permites?</p>
          <button onClick={() => preguntar(true)} disabled={cargando}>Confirmar</button>
        </div>
      )}
      {traza.length > 0 && (
        <details><summary>Qué hizo el agente</summary>
          <ol>{traza.map((t, i) => <li key={i}><code>{t.herramienta}</code> {JSON.stringify(t.args)}</li>)}</ol>
        </details>
      )}
    </div>
  );
}
