# Guion de Grabación de 90 Segundos — `LinkWeave` (Open Agentic Web Challenge)

> **Regla oficial obligatoria:** el video demo de **Open Agentic Web Challenge** debe durar **menos de 2 minutos**, mostrar el proyecto **corriendo en el navegador**, y estar **narrado con tu propia voz** (NO voz generada por IA).  
> Puedes grabarlo en **OBS**, **Clipchamp** o **Win + G** (Xbox Game Bar), subirlo **Público** a YouTube y pegarlo en Devpost antes del **11 de enero de 2027 (11:00 AM GMT-5)**.

---

## Preparación antes de grabar (10 s)
- Abre en tu navegador: **`https://linkweave-oaw.gabrielvalle.workers.dev/`**
- Maximiza la ventana (`F11` opcional) y limpia distracciones.

---

## Guion en Inglés *(recomendado para el jurado global — ~85 segundos)*

**[0:00 – 0:15] Intro + Qué es LinkWeave** *(mostrando la pantalla principal ya cargada)*
> *"Hi judges, I'm Gabriel Valle. This is LinkWeave, an open-source, MVP Profile 0.3 conforming website and browser runtime for the Open Agentic Web."*

**[0:15 – 0:32] Red de 3 agentes + Self-Audit en el navegador** *(señala el gráfico SVG y el Execution Trace)*
> *"Everything runs directly in my browser—not on a backend server. On load, the front agent `mesh_coordinator` delegates to `spec_auditor` and `topology_mapper`, passing ten out of ten MVP Profile 0.3 conformance checks."*

**[0:32 – 0:55] Consentimiento Cross-Origin con un peer real** *(haz clic en **`Connect Peer: NandaSeal`**, muestra el modal de consentimiento y pulsa **`Approve Public Fetch`**)*
> *"When I click Connect Peer NandaSeal, LinkWeave crosses an external origin boundary. Following spec section 3.2, it strips private context by default and asks my explicit permission before contacting the peer. After I approve, it fetches their public JSON artifacts over CORS and maps their live agent graph."*

**[0:55 – 1:10] Pestaña BYOK y artefactos públicos** *(haz clic en **`BYOK & Spec Artifacts`**, señala los links a `/agent-manifest.json`, `/linkweave_mesh.network.json`, `/links.json` y `/runtime.js`)*
> *"Under BYOK, visitors can plug in Mozilla Otari, OpenAI, or Gemini keys kept only in browser RAM—the host never pays for LLM calls. Every artifact including the reusable `runtime.js` ES module is publicly served with CORS."*

**[1:10 – 1:25] Cierre** *(vuelve a la pestaña principal)*
> *"The code is MIT-licensed on GitHub and live at `linkweave-oaw.gabrielvalle.workers.dev`. Thanks for watching!"*

---

## Versión rápida en Español *(si prefieres narrar en español)*
> *"Hola jurado, soy Gabriel Valle y este es **LinkWeave**, un sitio web abierto y runtime de navegador conforme con la especificación MVP Profile 0.3 del Open Agentic Web.*
> *Todo se ejecuta en mi navegador. Al abrir, el agente `mesh_coordinator` delega en `spec_auditor` y `topology_mapper` y verifica diez de diez puntos de conformidad.*
> *Al conectar un peer externo como **NandaSeal**, el runtime aplica privacidad deny-by-default y pide mi consentimiento explícito antes de leer sus JSON públicos por CORS y dibujar su topología.*
> *En la pestaña BYOK el usuario puede usar Mozilla Otari, OpenAI o Gemini guardando la llave solo en memoria RAM, sin costo para el servidor. Todos los artefactos, incluido `runtime.js`, son públicos y open source bajo licencia MIT en `linkweave-oaw.gabrielvalle.workers.dev`. ¡Gracias!"*
