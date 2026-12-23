export type Lang = "en" | "es";

const en = {
  voice: {
    hint: "Hold right ⌥ and say",
    hintTouch: "Hold ⌥ and say",
    examples: ["make it blue", "dark mode", "add a cloud", "delete the tree", "add a note saying hello", "show the benchmarks", "free fall", "undo"],
    placeholder: "make it blue",
    typeLabel: "type what you want changed on this page",
    hold: "hold to talk to this page",
    rule: "a rule, no model",
    unknown: "this page only knows a few things · try “make it blue”",
    nothing: "nothing to do there",
    denied: "the microphone is blocked · type it instead",
    back: "everything is back",
    note: "note",
    done: {
      color: "color changed", theme: "lights changed", hide: "gone · say “undo”", show: "it is back", wipe: "all gone · say “undo”",
      note: "noted", cloud: "one more cloud", size: "resized", go: "there it is", sound: "sound changed",
      language: "switching", fall: "oops", undo: "undone", reset: "everything is back",
    },
    privacy: "your browser may send demo audio to a speech service. The Mac app transcribes audio locally. Cloud planning is optional; with it enabled, an API or gateway planner that accepts images gets a picture of the window in front on every turn by default, and may receive a partial transcript while you speak. A live conversation, off by default, streams audio to its provider.",
  },
  bench: {
    tabs: {
      live: "live tasks", rules: "no model", spoken: "spoken commands", apps: "app tasks", web: "web tasks", sight: "sight tasks",
      clicks: "written clicks", difficult: "difficult interfaces", background: "background",
    },
    stamp: { launch: "m3 pro · 22 dec 2026", baseline: "m3 pro · chrome · 18 dec 2026" },
    rows: {
      spoken: "spanish · 50 spoken commands", spanish: "spanish", english: "english", written: "written sight clicks",
      run1: "run 1", run2: "run 2", run3: "run 3", run4: "run 4",
      finderFirst: "finder tasks before browser tasks (es)", ownOrder: "in their own order (es)",
    },
    launch: "Live tasks: 10 web pages and 5 games that go on while the agent thinks, one try each, on an M3 Pro. Measured by us, not an entry on the benchmark's site. The web pages ran on the strongest model, which is not the default: one run of those ten on the balanced model solved 3. The code changed between runs, some of it was built while working on these tasks, and two games of run 3 were not run and count as lost. The time, the cost and the runs that went worse are in documentation/BENCHMARKS.md, in the repository.",
  },
};

const es: typeof en = {
  voice: {
    hint: "Mantené ⌥ derecha y decí",
    hintTouch: "Mantené ⌥ y decí",
    examples: ["ponelo azul", "modo oscuro", "agregá una nube", "borrá el árbol", "agregá una nota que diga hola", "mostrame los benchmarks", "caída libre", "deshacé"],
    placeholder: "ponelo azul",
    typeLabel: "escribí qué querés cambiar en esta página",
    hold: "mantené apretado para hablarle a esta página",
    rule: "una regla, sin modelo",
    unknown: "esta página sabe pocas cosas · probá “ponelo azul”",
    nothing: "ahí no había nada que hacer",
    denied: "el micrófono está bloqueado · escribilo",
    back: "todo como estaba",
    note: "nota",
    done: {
      color: "color cambiado", theme: "luz cambiada", hide: "borrado · decí “deshacé”", show: "volvió", wipe: "todo borrado · decí “deshacé”",
      note: "anotado", cloud: "una nube más", size: "tamaño cambiado", go: "ahí está", sound: "sonido cambiado",
      language: "cambiando", fall: "uy", undo: "deshecho", reset: "todo como estaba",
    },
    privacy: "tu navegador puede enviar el audio de la demo a un servicio de reconocimiento de voz. La app transcribe el audio en tu Mac. El planificador en la nube es opcional; si lo activás, un planificador de API o gateway que acepta imágenes recibe por defecto una imagen de la ventana de adelante en cada turno, y puede recibir una transcripción parcial mientras hablás. Una conversación en vivo, que viene apagada, transmite el audio a su proveedor.",
  },
  bench: {
    tabs: {
      live: "tareas en vivo", rules: "sin modelo", spoken: "órdenes habladas", apps: "tareas de apps", web: "tareas web", sight: "tareas de vista",
      clicks: "clics escritos", difficult: "interfaces difíciles", background: "segundo plano",
    },
    stamp: { launch: "m3 pro · 22 dic 2026", baseline: "m3 pro · chrome · 18 dic 2026" },
    rows: {
      spoken: "español · 50 órdenes habladas", spanish: "español", english: "inglés", written: "clics escritos de vista",
      run1: "corrida 1", run2: "corrida 2", run3: "corrida 3", run4: "corrida 4",
      finderFirst: "tareas de Finder antes que las del navegador (es)", ownOrder: "en su propio orden (es)",
    },
    launch: "Tareas en vivo: 10 páginas web y 5 juegos que siguen mientras el agente piensa, un intento cada una, en una M3 Pro. Lo medimos nosotros y no está en el sitio del benchmark. Las páginas web se corrieron con el modelo más fuerte, que no es el predeterminado: una corrida de esas diez con el modelo equilibrado resolvió 3. El código cambió entre corridas, una parte se hizo trabajando sobre estas mismas tareas, y dos juegos de la corrida 3 no se corrieron y cuentan como perdidos. El tiempo, el costo y las corridas que salieron peor están en documentation/BENCHMARKS.md, en el repositorio.",
  },
};

export type Copy = typeof en;
export const COPY: Record<Lang, Copy> = { en, es };
