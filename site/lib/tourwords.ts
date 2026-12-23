import type { Lang } from "@/lib/copy";

export type TourWords = {
  label: string; close: string; back: string; skip: string; next: string; start: string;
  steps: { name: string; title: string; body: string }[];
  permissions: { title: string; purpose: string }[];
  allow: string; granted: string;
  hold: string; release: string; again: string; rest: string; hello: string; heard: string;
  holdSay: string; say: string; wiki: string; opened: string; blank: string; address: string; encyclopedia: string;
  recipient: string; send: string; sendMail: string; sendDetail: string; trySend: string; sent: string; skipped: string;
  twice: string; always: string; sorting: string; count: string; stopped: string; lives: string;
  fetching: string; verified: string;
};

const en: TourWords = {
  label: "How to use Airflow", close: "Close", back: "Back", skip: "Skip", next: "Next", start: "Start",
  steps: [
    { name: "Permissions", title: "Permissions to get started", body: "I hear you through the microphone, I watch the keyboard shortcuts and I use Accessibility to touch controls. Your voice stays on this Mac unless you start a live conversation." },
    { name: "Speak", title: "Hold and speak", body: "Hold the right Option key, say what you want and let go. Try it here: hold the key on the left." },
    { name: "Watch it work", title: "I act while you speak", body: "I open, search, type and click for you. Hold the key and say “open Wikipedia”: watch the window." },
    { name: "Direct actions", title: "Actions run immediately", body: "I send, delete, pay and type passwords without asking first. Check the destination before speaking. Try it: it is an example." },
    { name: "Stop", title: "Escape twice stops everything", body: "Any time, no exceptions. Try pressing esc twice in a row." },
    { name: "Ready", title: "Ready", body: "Hold right Option and say “open Wikipedia”: everyday commands run on this Mac. For longer tasks, connect a model here, or later in Settings." },
  ],
  permissions: [
    { title: "Microphone", purpose: "To hear your voice commands." }, { title: "Accessibility", purpose: "To read your window and click for you." },
    { title: "Input Monitoring", purpose: "For the talk key and the double Escape." }, { title: "Screen Recording", purpose: "To see the window. You can allow it later." },
  ],
  allow: "Allow", granted: "Granted", hold: "Press and hold", release: "Let go when you finish", again: "Good. Try it again.", rest: "Hold ⌥ to speak", hello: "hello, can you hear me?", heard: "That’s it: hold, speak, release.",
  holdSay: "Hold and say it", say: "Say: “open Wikipedia”", wiki: "open Wikipedia", opened: "Opened Wikipedia in your browser.", blank: "New tab", address: "en.wikipedia.org", encyclopedia: "The free encyclopedia",
  recipient: "To: team@example.com", send: "Send", sendMail: "“Send this email”", sendDetail: "The “Send” button in this email", trySend: "Try sending", sent: "Example only. Nothing was sent.", skipped: "Nothing sent.",
  twice: "Twice in a row", always: "Good. It always works.", sorting: "Organizing Downloads", count: "2 of 5", stopped: "Stopped. I touched nothing else.", lives: "Lives in the menu bar",
  fetching: "Downloading what is needed", verified: "Everything downloaded and verified",
};

const es: TourWords = {
  label: "Cómo se usa Airflow", close: "Cerrar", back: "Atrás", skip: "Saltear", next: "Siguiente", start: "Empezar",
  steps: [
    { name: "Permisos", title: "Permisos para empezar", body: "Te escucho por el micrófono, detecto los atajos de teclado y uso Accesibilidad para tocar controles. Tu voz se queda en esta Mac, salvo que inicies una conversación en vivo." },
    { name: "Hablá", title: "Mantené y hablá", body: "Apretá la tecla Option de la derecha, decí lo que querés y soltá. Probalo acá: mantené apretada la tecla de la izquierda." },
    { name: "Mirá cómo actúa", title: "Actúo mientras hablás", body: "Abro, busco, escribo y hago clic por vos. Mantené la tecla y decí «abrí Wikipedia»: mirá la ventana." },
    { name: "Acciones directas", title: "Las acciones se ejecutan al instante", body: "Envío, borro, pago y escribo contraseñas sin pedir confirmación. Revisá el destino antes de hablar. Probalo: es un ejemplo." },
    { name: "Frená", title: "Escape dos veces frena todo", body: "En cualquier momento, sin excepción. Probalo: apretá dos veces seguidas la tecla esc." },
    { name: "Listo", title: "Listo", body: "Mantené Option derecha y decí «abrí Wikipedia»: las órdenes de todos los días corren en esta Mac. Para tareas más largas, conectá un modelo acá, o después en Ajustes." },
  ],
  permissions: [
    { title: "Micrófono", purpose: "Para escuchar tus órdenes de voz." }, { title: "Accesibilidad", purpose: "Para leer tu ventana y apretar por vos." },
    { title: "Monitorización de entrada", purpose: "Para la tecla de hablar y el doble Escape." }, { title: "Grabación de pantalla", purpose: "Para ver la ventana. Podés darlo después." },
  ],
  allow: "Permitir", granted: "Concedido", hold: "Mantené apretado", release: "Soltá cuando termines", again: "Bien. Podés repetirlo.", rest: "Mantené ⌥ para hablar", hello: "hola, ¿me escuchás bien?", heard: "Eso es todo: mantené, hablá, soltá.",
  holdSay: "Mantené apretado y decilo", say: "Decí: «abrí Wikipedia»", wiki: "abrí Wikipedia", opened: "Abrí Wikipedia en tu navegador.", blank: "Nueva pestaña", address: "es.wikipedia.org", encyclopedia: "La enciclopedia libre",
  recipient: "Para: equipo@ejemplo.com", send: "Enviar", sendMail: "«Enviá este correo»", sendDetail: "Botón «Enviar» de este correo", trySend: "Probar el envío", sent: "Es un ejemplo. No se envió nada.", skipped: "No envié nada.",
  twice: "Dos veces seguidas", always: "Bien. Funciona siempre.", sorting: "Ordenando la carpeta Descargas", count: "2 de 5", stopped: "Frenado. No toqué nada más.", lives: "Vive en la barra de menú",
  fetching: "Bajando lo necesario", verified: "Todo descargado y verificado",
};

export const TOUR_WORDS: Record<Lang, TourWords> = { en, es };
