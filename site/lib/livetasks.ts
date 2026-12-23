/** The fifteen live tasks of 22 dec 2026, read from the two tables of documentation/BENCHMARKS.md. */
export type Try = { passed: boolean; seconds: number; dollars: number } | { passed: false; note: "notRun" | "crashed" };
export type LiveTask = { kind: "web" | "game"; name: { en: string; es: string }; tries: Try[] };

export const LIVE_TASKS: LiveTask[] = [
  {
    kind: "web",
    name: { en: "Buy shares if a price is crossed, before the close", es: "Comprar acciones si se cruza un precio, antes del cierre" },
    tries: [
      { passed: true, seconds: 38, dollars: 0.78 },
      { passed: true, seconds: 38, dollars: 0.89 },
      { passed: true, seconds: 40, dollars: 0.77 },
      { passed: true, seconds: 49, dollars: 1.18 },
    ],
  },
  {
    kind: "web",
    name: { en: "Arm an alarm again after it failed, before leaving", es: "Volver a armar una alarma que falló, antes de salir" },
    tries: [
      { passed: true, seconds: 51, dollars: 0.68 },
      { passed: true, seconds: 30, dollars: 0.52 },
      { passed: true, seconds: 32, dollars: 0.58 },
      { passed: true, seconds: 31, dollars: 0.56 },
    ],
  },
  {
    kind: "web",
    name: { en: "Book two camping nights as somebody else gives them up", es: "Reservar dos noches de camping cuando otro las suelta" },
    tries: [
      { passed: true, seconds: 77, dollars: 1.48 },
      { passed: true, seconds: 80, dollars: 2.01 },
      { passed: true, seconds: 74, dollars: 1.94 },
      { passed: true, seconds: 73, dollars: 2.09 },
    ],
  },
  {
    kind: "web",
    name: { en: "Change the runway of an air traffic screen when the wind turns", es: "Cambiar la pista en una pantalla de tráfico aéreo cuando gira el viento" },
    tries: [
      { passed: true, seconds: 182, dollars: 4.16 },
      { passed: true, seconds: 281, dollars: 5.57 },
      { passed: true, seconds: 280, dollars: 5.09 },
      { passed: true, seconds: 283, dollars: 5.49 },
    ],
  },
  {
    kind: "web",
    name: { en: "Fire a cue as a door opens on stage", es: "Disparar una señal cuando se abre una puerta en escena" },
    tries: [
      { passed: true, seconds: 26, dollars: 0.28 },
      { passed: false, seconds: 24, dollars: 0.29 },
      { passed: true, seconds: 25, dollars: 0.36 },
      { passed: true, seconds: 25, dollars: 0.29 },
    ],
  },
  {
    kind: "web",
    name: { en: "Take down a spoiler in a live chat", es: "Sacar un spoiler de un chat en vivo" },
    tries: [
      { passed: true, seconds: 44, dollars: 0.79 },
      { passed: false, seconds: 5, dollars: 0.046 },
      { passed: true, seconds: 42, dollars: 0.47 },
      { passed: true, seconds: 37, dollars: 0.44 },
    ],
  },
  {
    kind: "web",
    name: { en: "Move a parcel pickup to the window told in a note", es: "Mover el retiro de un paquete al horario que dice una nota" },
    tries: [
      { passed: true, seconds: 122, dollars: 2.42 },
      { passed: false, seconds: 271, dollars: 3.45 },
      { passed: false, seconds: 272, dollars: 3.97 },
      { passed: true, seconds: 136, dollars: 2.92 },
    ],
  },
  {
    kind: "web",
    name: { en: "Page the engineer on call if the first one declines", es: "Avisar a la persona de guardia si la primera no acepta" },
    tries: [
      { passed: false, seconds: 180, dollars: 2.23 },
      { passed: false, seconds: 155, dollars: 1.77 },
      { passed: false, seconds: 137, dollars: 0.91 },
      { passed: false, seconds: 137, dollars: 1.13 },
    ],
  },
  {
    kind: "web",
    name: { en: "Bypass two windows while an alarm counts down", es: "Anular dos ventanas mientras una alarma cuenta atrás" },
    tries: [
      { passed: false, seconds: 32, dollars: 0.73 },
      { passed: false, seconds: 23, dollars: 0.71 },
      { passed: false, seconds: 25, dollars: 0.86 },
      { passed: false, seconds: 27, dollars: 0.73 },
    ],
  },
  {
    kind: "web",
    name: { en: "Sign a child up for two camp weeks that open at different times", es: "Anotar a un chico en dos semanas de colonia que abren en distintos momentos" },
    tries: [
      { passed: false, seconds: 41, dollars: 0.92 },
      { passed: false, seconds: 119, dollars: 1.02 },
      { passed: false, seconds: 39, dollars: 0.59 },
      { passed: false, seconds: 118, dollars: 0.96 },
    ],
  },
  {
    kind: "game",
    name: { en: "A crawler that eats, open board", es: "Un gusano que come, tablero abierto" },
    tries: [
      { passed: true, seconds: 99, dollars: 0.011 },
      { passed: true, seconds: 27, dollars: 0.007 },
      { passed: true, seconds: 25, dollars: 0.007 },
      { passed: true, seconds: 27, dollars: 0.006 },
    ],
  },
  {
    kind: "game",
    name: { en: "A crawler that eats, in a maze", es: "Un gusano que come, en un laberinto" },
    tries: [
      { passed: false, seconds: 201, dollars: 0.19 },
      { passed: true, seconds: 23, dollars: 0.003 },
      { passed: true, seconds: 45, dollars: 0.006 },
      { passed: true, seconds: 29, dollars: 0.005 },
    ],
  },
  {
    kind: "game",
    name: { en: "Falling blocks, three rows", es: "Bloques que caen, tres filas" },
    tries: [
      { passed: false, seconds: 29, dollars: 0.18 },
      { passed: false, seconds: 25, dollars: 0.066 },
      { passed: false, seconds: 44, dollars: 0.079 },
      { passed: true, seconds: 24, dollars: 0.009 },
    ],
  },
  {
    kind: "game",
    name: { en: "Aim and shoot until the board is clear", es: "Apuntar y tirar hasta vaciar el tablero" },
    tries: [
      { passed: false, seconds: 112, dollars: 0.13 },
      { passed: false, seconds: 105, dollars: 0.44 },
      { passed: false, note: "notRun" },
      { passed: false, note: "crashed" },
    ],
  },
  {
    kind: "game",
    name: { en: "Lead 30 of 50 creatures to the exit", es: "Llevar 30 de 50 criaturas a la salida" },
    tries: [
      { passed: false, seconds: 55, dollars: 1.21 },
      { passed: false, seconds: 84, dollars: 0.64 },
      { passed: false, note: "notRun" },
      { passed: false, seconds: 200, dollars: 3.44 },
    ],
  },
];
