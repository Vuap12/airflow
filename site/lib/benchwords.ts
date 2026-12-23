import type { Lang } from "@/lib/copy";

export type MatrixWords = {
  caption: string; task: string; pass: string; web: string; games: string; total: string;
  passed: string; failed: string; notRun: string; crashed: string;
};
type ClipWords = { name: string; title: string; body: string; run: string; model?: "deepseek" | "mistral" };
type BenchWords = {
  title: string;
  summary: string;
  film: { label: string; note: string };
  figures: { label: string; count: number; decimals?: number; suffix: string; note: string }[];
  live: { title: string; body: string; short: string; how: string };
  matrix: MatrixWords;
  clips: { title: string; body: string; play: string; pause: string; all: ClipWords[] };
  suites: { title: string; more: string };
};

const en: BenchWords = {
  title: "Measured in the open",
  summary: "Every full run, the good and the bad, and the recordings to look at.",
  film: {
    label: "Film: spoken requests carried out on a real Mac",
    note: "Real screen, synthetic voices, no microphone.",
  },
  figures: [
    { label: "From the last word to the screen", count: 0.31, decimals: 2, suffix: "\u00a0s", note: "Median of ten commands, microphone delay aside." },
    { label: "Commands right with no model", count: 84, suffix: "\u00a0%", note: "52 of 62 in English, on made-up screens." },
    { label: "Live tasks done, on average", count: 8, suffix: "\u00a0/\u00a015", note: "Best run 10, worst 6." },
  ],
  live: { title: "Fifteen live tasks, four full runs", body: "One try each, on pages and games that do not wait.", short: "Measured by us on an M3 Pro. The web pages used the strongest model, not the default.", how: "How it was measured" },
  matrix: {
    caption: "Result and time of every live task in each of the four full runs", task: "Task", pass: "Run", web: "Web pages", games: "Games", total: "Done",
    passed: "Done", failed: "Not done", notRun: "Not run", crashed: "Crashed",
  },
  clips: {
    title: "Watch it work", body: "Real speed. Our own easy pages, with typed requests.",
    play: "Play", pause: "Pause",
    all: [
      { name: "files", title: "Tidy up photos", body: "Rename, move, undo.", run: "1.3 s, 0.9 s and 0.2 s · US$0.012", model: "deepseek" },
      { name: "booking", title: "Book a table", body: "Eight is full. It takes 8:30.", run: "5.1 s · US$0.0054", model: "deepseek" },
      { name: "inbox", title: "Sort an inbox", body: "Five labels, two spam out.", run: "18.9 s · US$0.0028", model: "mistral" },
      { name: "expenses", title: "File expenses", body: "Five receipts, submitted.", run: "21.4 s · US$0.027", model: "deepseek" },
      { name: "everyday", title: "Everyday commands", body: "Ten in a row, pauses cut.", run: "0.31 s median · no model, no network" },
      { name: "quadrapassel", title: "Falling blocks", body: "A run that passed. Others did not.", run: "26.9 s · US$0.009", model: "deepseek" },
    ],
  },
  suites: { title: "The rest of the tests", more: "Read the full report" },
};

const es: BenchWords = {
  title: "Medido a la vista de todos",
  summary: "Todas las corridas completas, las buenas y las malas, y las grabaciones para mirar.",
  film: {
    label: "Película: pedidos hablados resueltos en una Mac real",
    note: "Pantalla real, voces sintéticas, sin micrófono.",
  },
  figures: [
    { label: "De la última palabra a la pantalla", count: 0.31, decimals: 2, suffix: "\u00a0s", note: "Mediana de diez órdenes, sin contar el micrófono." },
    { label: "Órdenes acertadas sin modelo", count: 81, suffix: "\u00a0%", note: "50 de 62 en español, en pantallas inventadas." },
    { label: "Tareas en vivo resueltas, en promedio", count: 8, suffix: "\u00a0/\u00a015", note: "La mejor corrida, 10. La peor, 6." },
  ],
  live: { title: "Quince tareas en vivo, cuatro corridas", body: "Un intento cada una, en páginas y juegos que no esperan.", short: "Lo medimos nosotros en una M3 Pro. Las páginas web usaron el modelo más fuerte, no el predeterminado.", how: "Cómo se midió" },
  matrix: {
    caption: "Resultado y tiempo de cada tarea en vivo en las cuatro corridas completas", task: "Tarea", pass: "Corrida", web: "Páginas web", games: "Juegos", total: "Resueltas",
    passed: "Resuelta", failed: "Sin resolver", notRun: "No se corrió", crashed: "Se cerró",
  },
  clips: {
    title: "Miralo trabajar", body: "Velocidad real. Páginas nuestras, fáciles, con pedidos escritos.",
    play: "Reproducir", pause: "Pausar",
    all: [
      { name: "files", title: "Ordenar fotos", body: "Renombra, mueve y deshace.", run: "1,3 s, 0,9 s y 0,2 s · US$0,012", model: "deepseek" },
      { name: "booking", title: "Reservar una mesa", body: "A las ocho está lleno. Toma 8:30.", run: "5,1 s · US$0,0054", model: "deepseek" },
      { name: "inbox", title: "Ordenar el correo", body: "Cinco etiquetas, dos spam afuera.", run: "18,9 s · US$0,0028", model: "mistral" },
      { name: "expenses", title: "Rendir gastos", body: "Cinco recibos, enviados.", run: "21,4 s · US$0,027", model: "deepseek" },
      { name: "everyday", title: "Órdenes de todos los días", body: "Diez seguidas, sin las pausas.", run: "0,31 s de mediana · sin modelo, sin red" },
      { name: "quadrapassel", title: "Bloques que caen", body: "Una corrida que salió bien. Otras no.", run: "26,9 s · US$0,009", model: "deepseek" },
    ],
  },
  suites: { title: "El resto de las pruebas", more: "Leer el informe completo" },
};

export const BENCH_WORDS: Record<Lang, BenchWords> = { en, es };
