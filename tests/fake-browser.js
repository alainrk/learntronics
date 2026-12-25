// board.js and ui.js ask for these when they load. The unit tests never draw anything.
globalThis.matchMedia ??= () => ({ matches: false })
globalThis.requestAnimationFrame ??= () => 0
globalThis.document ??= { addEventListener() {} }
