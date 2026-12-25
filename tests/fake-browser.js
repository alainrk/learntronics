// board.js asks for these when it loads. The unit tests never draw anything.
globalThis.matchMedia ??= () => ({ matches: false })
globalThis.requestAnimationFrame ??= () => 0
