import type { Lang } from "@/lib/copy";

type Row = { title: string; hint?: string };
export type PageId = "general" | "behavior" | "screen" | "privacy" | "providers" | "usage";
export type PageWords = { title: string; hint: string };
export type SettingsWords = {
  label: string; close: string; search: string; nothing: string;
  groups: { title: string; pages: PageId[] }[];
  pages: Record<PageId, PageWords>;
  general: { talk: string; language: Row; languages: string[]; call: string; calls: string[]; key: Row; keyButton: string; login: string; permissions: string; permissionNames: string[]; granted: string };
  behavior: { mode: string; modes: Row[]; warning: string; working: string; background: Row; targets: Row; replies: string; speak: Row };
  screen: { sees: string; pictures: string; choices: Row[]; checking: string; check: Row };
  privacy: { leaves: string; stays: string; leaving: [string, string]; pictures: [string, string]; staying: string[]; history: Row; clear: string; cleared: string };
  providers: { keys: string; local: string; using: string; without: string; closed: string; note: string };
  usage: { sample: string; tiles: { title: string; figure: string; note: string }[]; who: string; shares: { title: string; share: number }[] };
};

const en: SettingsWords = {
  label: "Airflow settings", close: "Close", search: "Search settings", nothing: "Nothing with that name.",
  groups: [{ title: "You", pages: ["general"] }, { title: "How I work", pages: ["behavior", "screen", "privacy"] }, { title: "Intelligence", pages: ["providers"] }, { title: "This Mac", pages: ["usage"] }],
  pages: {
    general: { title: "General", hint: "How you talk to me and what you let me do on this Mac." },
    behavior: { title: "Behavior", hint: "What I do with what you ask, and how much of it you watch." },
    screen: { title: "Screen", hint: "What the model sees of your window, and who reviews what I did." },
    privacy: { title: "Privacy", hint: "What leaves this Mac with the current settings, and what never does." },
    providers: { title: "Providers", hint: "Give me a model. Use the subscription you already have, a key, or one that runs here." },
    usage: { title: "Usage and metrics", hint: "How much I solve here and how much in the cloud. I count only times and results, never what you said." },
  },
  general: {
    talk: "Speak", language: { title: "Language", hint: "25 languages. On automatic I detect which one you speak." }, languages: ["Automatic", "English", "Español", "Português", "Français"],
    call: "How you call me", calls: ["Hold a key", "Say “Hey Airflow”", "I always listen"], key: { title: "Hold key", hint: "Hold it while you speak." }, keyButton: "right ⌥", login: "Open at login",
    permissions: "macOS permissions", permissionNames: ["Microphone", "Accessibility", "Input Monitoring", "Screen Recording"], granted: "Granted",
  },
  behavior: {
    mode: "Mode", modes: [{ title: "Act", hint: "I act the moment you ask." }, { title: "Guide", hint: "I explain and point where to tap. I touch nothing." }],
    warning: "In Act I send, delete, pay and type passwords without asking. Check where the request points before speaking.",
    working: "While I work", background: { title: "Keep going in the background", hint: "I work in my window while you use another. Your pointer does not move." },
    targets: { title: "Show what I am about to touch", hint: "An orange border on the control, before I act." }, replies: "Replies", speak: { title: "Speak replies", hint: "I read them out loud, with this Mac’s voice. Escape twice silences me." },
  },
  screen: {
    sees: "What it sees", pictures: "Pictures for the model",
    choices: [
      { title: "On every turn", hint: "A picture of the window with each step. It gets more right where controls have no names, like a board." },
      { title: "Only when needed", hint: "A picture only when the window does not describe itself. A live conversation gets none." },
      { title: "Never", hint: "The model reads only names and text. It cannot follow boards, canvases or drawn documents." },
    ],
    checking: "Verification", check: { title: "Check the result", hint: "A fast model looks at the screen and confirms the task was done before calling it finished." },
  },
  privacy: {
    leaves: "Leaves your Mac, toward the model you chose", stays: "Always stays here", leaving: ["Your request, already in text.", "The text and the controls of the window."],
    pictures: ["A picture of the window on every turn.", "A picture of the window only when it is needed."], staying: ["Your voice: I transcribe it on this Mac.", "What is in password fields.", "Your details and the request history."],
    history: { title: "Request history", hint: "Kept on this Mac to repeat what you already did." }, clear: "Clear", cleared: "Nothing to clear",
  },
  providers: { keys: "API keys", local: "Run on this Mac, no key", using: "In use", without: "No key", closed: "Not open", note: "Tap a provider to use it. Keys stay in the Mac Keychain." },
  usage: {
    sample: "Sample figures", tiles: [{ title: "Commands", figure: "89", note: "in 7 days" }, { title: "First action", figure: "0.19 s", note: "median, by rules" }, { title: "Cloud task", figure: "2.7 s", note: "median, end to end" }, { title: "API spend", figure: "US$ 0.09", note: "estimate" }],
    who: "Who solved each request", shares: [{ title: "Rules and memory", share: 50 }, { title: "Local models", share: 42 }, { title: "Cloud", share: 8 }],
  },
};

const es: SettingsWords = {
  label: "Ajustes de Airflow", close: "Cerrar", search: "Buscar en ajustes", nothing: "No hay nada con ese nombre.",
  groups: [{ title: "Vos", pages: ["general"] }, { title: "Cómo trabajo", pages: ["behavior", "screen", "privacy"] }, { title: "Inteligencia", pages: ["providers"] }, { title: "Esta Mac", pages: ["usage"] }],
  pages: {
    general: { title: "General", hint: "Cómo me hablás y qué me dejás hacer en esta Mac." },
    behavior: { title: "Comportamiento", hint: "Qué hago con lo que me pedís, y cuánto me ves hacerlo." },
    screen: { title: "Pantalla", hint: "Qué ve el modelo de tu ventana, y quién revisa lo que hice." },
    privacy: { title: "Privacidad", hint: "Qué sale de esta Mac con los ajustes de ahora, y qué no sale nunca." },
    providers: { title: "Proveedores", hint: "Dame un modelo. Usá la suscripción que ya tenés, una clave, o uno que corra acá." },
    usage: { title: "Uso y métricas", hint: "Cuánto resuelvo acá y cuánto en la nube. Solo cuento tiempos y resultados, nunca lo que dijiste." },
  },
  general: {
    talk: "Hablar", language: { title: "Idioma", hint: "25 idiomas. En automático detecto en cuál hablás." }, languages: ["Automático", "Español", "English", "Português", "Français"],
    call: "Cómo me llamás", calls: ["Mantener una tecla", "Decir «Hola Airflow»", "Escucho siempre"], key: { title: "Tecla para hablar", hint: "Mantenela apretada mientras hablás." }, keyButton: "⌥ derecha", login: "Abrir al iniciar sesión",
    permissions: "Permisos de macOS", permissionNames: ["Micrófono", "Accesibilidad", "Monitorización de entrada", "Grabación de pantalla"], granted: "Concedido",
  },
  behavior: {
    mode: "Modo", modes: [{ title: "Actuar", hint: "Hago lo que pedís apenas lo decís." }, { title: "Guiar", hint: "Te explico y te marco dónde tocar. No toco nada." }],
    warning: "En Actuar envío, borro, pago y escribo contraseñas sin preguntar. Revisá a dónde apunta el pedido antes de hablar.",
    working: "Mientras actúo", background: { title: "Seguir en segundo plano", hint: "Trabajo en mi ventana mientras usás otra. Tu puntero no se mueve." },
    targets: { title: "Mostrar lo que voy a tocar", hint: "Un borde naranja sobre el control, antes de actuar." }, replies: "Respuestas", speak: { title: "Decir las respuestas", hint: "Las leo en voz alta, con la voz de esta Mac. Escape dos veces me calla." },
  },
  screen: {
    sees: "Lo que ve", pictures: "Imágenes para el modelo",
    choices: [
      { title: "En cada turno", hint: "Una imagen de la ventana en cada paso. Acierta más donde los controles no tienen nombre, como un tablero." },
      { title: "Solo si hace falta", hint: "Una imagen solo cuando la ventana no se describe sola. Una conversación en vivo no recibe ninguna." },
      { title: "Nunca", hint: "El modelo lee solo nombres y texto. No puede seguir tableros, lienzos ni documentos dibujados." },
    ],
    checking: "Verificación", check: { title: "Comprobar el resultado", hint: "Un modelo rápido mira la pantalla y confirma que la tarea quedó hecha antes de darla por terminada." },
  },
  privacy: {
    leaves: "Sale de tu Mac, hacia el modelo que elegiste", stays: "Se queda siempre acá", leaving: ["Tu pedido, ya en texto.", "El texto y los controles de la ventana."],
    pictures: ["Una imagen de la ventana en cada turno.", "Una imagen de la ventana solo cuando hace falta."], staying: ["Tu voz: la transcribo en esta Mac.", "Lo que hay en campos de contraseña.", "Tus datos y el historial de órdenes."],
    history: { title: "Historial de órdenes", hint: "Se guarda en esta Mac para repetir lo que ya hiciste." }, clear: "Borrar", cleared: "No había nada para borrar",
  },
  providers: { keys: "Claves de API", local: "Corren en esta Mac, sin clave", using: "En uso", without: "Sin clave", closed: "No está abierto", note: "Tocá un proveedor para usarlo. Las claves quedan en el llavero de la Mac." },
  usage: {
    sample: "Cifras de ejemplo", tiles: [{ title: "Comandos", figure: "89", note: "en 7 días" }, { title: "Primera acción", figure: "0,19 s", note: "mediana, por reglas" }, { title: "Tarea con nube", figure: "2,7 s", note: "mediana de punta a punta" }, { title: "Gasto API", figure: "US$ 0,09", note: "estimado" }],
    who: "Quién resolvió cada pedido", shares: [{ title: "Reglas y memoria", share: 50 }, { title: "Modelos locales", share: 42 }, { title: "Nube", share: 8 }],
  },
};

export const SETTINGS_WORDS: Record<Lang, SettingsWords> = { en, es };
