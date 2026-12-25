/* Runs small Arduino programs. It knows the part of the language that the lessons use.
   compile(code) reads the program and throws an Error with a line number when it cannot.
   new Sketch(code, io) runs it in its own time: tick(ms) moves that time forward.
   io: { mode(pin, 'in'|'out'|'pullup'), write(pin, level 0..1), read(pin) -> volts, print(text) } */
import { tx } from './i18n.js'

const TYPES = ['void', 'int', 'long', 'float', 'double', 'bool', 'boolean', 'byte', 'char', 'unsigned', 'String']
const WORDS = [...TYPES, 'const', 'if', 'else', 'for', 'while', 'return', 'break', 'continue']
const CONST = {
  HIGH: 1,
  LOW: 0,
  true: 1,
  false: 0,
  INPUT: 'in',
  OUTPUT: 'out',
  INPUT_PULLUP: 'pullup',
  LED_BUILTIN: 13,
  A0: 14,
  A1: 15,
  A2: 16,
  A3: 17,
  A4: 18,
  A5: 19,
}
const PWM_PINS = [3, 5, 6, 9, 10, 11]
/* name: [how many values, gives a float] */
const BUILTIN = {
  pinMode: [2],
  digitalWrite: [2],
  digitalRead: [1],
  analogWrite: [2],
  analogRead: [1],
  delay: [1],
  millis: [0],
  map: [5],
  constrain: [3],
  abs: [1],
  min: [2],
  max: [2],
  random: [1, 2],
  'Serial.begin': [1],
  'Serial.print': [1],
  'Serial.println': [0, 1],
}
const LEVELS = [
  ['||'],
  ['&&'],
  ['|'],
  ['^'],
  ['&'],
  ['==', '!='],
  ['<', '>', '<=', '>='],
  ['<<', '>>'],
  ['+', '-'],
  ['*', '/', '%'],
]

const fail = (line, text) => {
  throw new Error(tx('Line %1: %2', line, text))
}

function tokens(code) {
  const out = [],
    defs = {}
  code = code.replace(/\/\*[\s\S]*?\*\//g, (x) => x.replace(/[^\n]/g, ' ')).replace(/\/\/.*/g, '')
  code.split('\n').forEach((text, i) => {
    const line = i + 1,
      def = text.match(/^\s*#define\s+(\w+)\s+(.+?)\s*$/)
    if (def) {
      defs[def[1]] = scan(def[2], line)
      return
    }
    if (/^\s*#/.test(text)) fail(line, tx('this board cannot load libraries.'))
    for (const t of scan(text, line))
      out.push(...(Object.hasOwn(defs, t.v) && t.k === 'name' ? defs[t.v].map((d) => ({ ...d, line })) : [t]))
  })
  out.push({ k: 'end', v: tx('the end of the program'), line: code.split('\n').length })
  return out
}
function scan(text, line) {
  const re =
      /\s*(?:(\d+\.\d*|\.\d+|0x[\da-f]+|\d+)[uUlLfF]*|([A-Za-z_]\w*(?:\.[a-z]\w*)?)|"((?:[^"\\]|\\.)*)"|'(\\.|[^'\\])'|(<<=|>>=|\+\+|--|&&|\|\||[+\-*/%=!<>|&^]=|<<|>>|[-+*/%=<>!~&|^?:;,(){}[\]]))/iy,
    out = []
  const plain = (s) => s.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\(.)/g, '$1')
  while (re.lastIndex < text.trimEnd().length) {
    const at = re.lastIndex,
      m = re.exec(text)
    if (!m) fail(line, tx('cannot read "%1".', text.slice(at).trim().slice(0, 12)))
    if (m[1]) out.push({ k: 'num', v: Number(m[1]), float: m[1].includes('.'), line })
    else if (m[2]) out.push({ k: WORDS.includes(m[2]) ? 'word' : 'name', v: m[2], line })
    else if (m[3] != null) out.push({ k: 'text', v: plain(m[3]), line })
    else if (m[4]) out.push({ k: 'num', v: plain(m[4]).charCodeAt(0), line })
    else out.push({ k: 'op', v: m[5], line })
  }
  return out
}

function compile(code) {
  const T = tokens(code),
    funcs = {},
    globals = []
  let i = 0,
    scopes = [{}]
  const is = (v) => T[i].v === v && T[i].k !== 'text',
    take = (v) => is(v) && ++i,
    need = (v) => {
      if (!take(v)) {
        const line = v === ';' && i ? T[i - 1].line : T[i].line
        fail(
          line,
          v === ';' ? tx('a semicolon ; is missing at the end.') : tx('expected %1 but found "%2".', v, T[i].v),
        )
      }
    },
    name = () => (T[i].k === 'name' ? T[i++].v : fail(T[i].line, tx('expected a name but found "%1".', T[i].v)))
  const isType = () => T[i].k === 'word' && (TYPES.includes(T[i].v) || T[i].v === 'const')
  const type = () => {
    let t = ''
    while (isType()) {
      const v = T[i++].v
      if (v !== 'const') t = v
    }
    return t === 'float' || t === 'double' ? 'float' : t === 'String' ? 'text' : t === 'void' ? 'void' : 'int'
  }
  const look = (n) => {
    for (let k = scopes.length - 1; k >= 0; k--) if (Object.hasOwn(scopes[k], n)) return scopes[k][n]
    return null
  }
  /* every expression knows if it is a whole number, a float or text, because 5 / 2 is 2 in this language */
  function value() {
    const t = T[i++]
    if (t.k === 'num') return { op: 'num', v: t.v, type: t.float ? 'float' : 'int' }
    if (t.k === 'text') return { op: 'num', v: t.v, type: 'text' }
    if (t.v === '(') {
      if (isType()) {
        const to = type()
        need(')')
        return { op: 'cast', a: unary(), type: to }
      }
      const e = expr()
      need(')')
      return e
    }
    if (t.k !== 'name') fail(t.line, tx('"%1" does not belong here.', t.v))
    if (take('(')) {
      const args = []
      if (!is(')'))
        do args.push(assign())
        while (take(','))
      need(')')
      const b = Object.hasOwn(BUILTIN, t.v) && BUILTIN[t.v]
      if (b && !b.includes(args.length))
        fail(t.line, tx('%1 needs %2 values, not %3.', t.v, b.join(tx(' or ')), args.length))
      return { op: 'call', name: t.v, args, line: t.line, builtin: !!b, type: 'int' }
    }
    if (Object.hasOwn(CONST, t.v)) return { op: 'num', v: CONST[t.v], type: 'int' }
    const known = look(t.v)
    if (!known) fail(t.line, tx('there is nothing called "%1". Check the spelling, also of capital letters.', t.v))
    if (take('[')) {
      const at = expr()
      need(']')
      return { op: 'item', name: t.v, at, line: t.line, type: known.type }
    }
    return { op: 'var', name: t.v, line: t.line, type: known.type, fixed: known.fixed }
  }
  function postfix() {
    const e = value()
    if (is('++') || is('--'))
      return { op: 'step', a: target(e), d: T[i++].v === '++' ? 1 : -1, after: true, type: e.type }
    return e
  }
  function unary() {
    for (const o of ['!', '-', '+', '~'])
      if (take(o)) {
        const a = unary()
        return { op: 'un', o, a, type: o === '!' ? 'int' : a.type }
      }
    if (is('++') || is('--')) {
      const d = T[i++].v === '++' ? 1 : -1,
        e = target(unary())
      return { op: 'step', a: e, d, type: e.type }
    }
    return postfix()
  }
  function binary(n = 0) {
    if (n === LEVELS.length) return unary()
    let a = binary(n + 1)
    while (T[i].k === 'op' && LEVELS[n].includes(T[i].v)) {
      const { v: o, line } = T[i++],
        b = binary(n + 1),
        kinds = [a.type, b.type]
      a = {
        op: 'bin',
        o,
        a,
        b,
        line,
        type: n < 8 ? 'int' : kinds.includes('text') ? 'text' : kinds.includes('float') ? 'float' : 'int',
      }
    }
    return a
  }
  function target(e) {
    if (e.op !== 'var' && e.op !== 'item') fail(T[i].line, tx('only a variable can be changed.'))
    if (e.fixed) fail(e.line, tx('"%1" is const, so it cannot change.', e.name))
    return e
  }
  function assign() {
    const c = binary()
    if (take('?')) {
      const a = assign()
      need(':')
      const b = assign()
      return { op: 'if?', c, a, b, type: a.type === 'float' || b.type === 'float' ? 'float' : a.type }
    }
    if (T[i].k === 'op' && /^([-+*/%&|^]|<<|>>)?=$/.test(T[i].v)) {
      const { v: o, line } = T[i++],
        to = target(c),
        from = assign()
      return {
        op: 'set',
        to,
        from:
          o === '='
            ? from
            : {
                op: 'bin',
                o: o.slice(0, -1),
                a: to,
                b: from,
                line,
                type: to.type === 'text' ? 'text' : to.type === 'float' || from.type === 'float' ? 'float' : 'int',
              },
        type: to.type,
      }
    }
    return c
  }
  const expr = assign
  function declare() {
    const fixed = is('const'),
      t = type(),
      list = []
    if (t === 'void') fail(T[i].line, tx('a new function cannot start here. Is a closing } missing above?'))
    do {
      const line = T[i].line,
        n = name()
      let size = null,
        items = null,
        init = null
      if (take('[')) {
        size = is(']') ? { op: 'num', v: 0 } : expr()
        need(']')
        if (take('=')) {
          need('{')
          items = []
          while (!is('}')) {
            items.push(assign())
            if (!take(',')) break
          }
          need('}')
        }
      } else if (take('=')) init = assign()
      scopes[scopes.length - 1][n] = { type: t, fixed }
      list.push({ op: 'let', name: n, size, items, init, type: t, line })
    } while (take(','))
    need(';')
    return { op: 'many', list }
  }
  function block() {
    const list = []
    scopes.push({})
    while (!is('}')) {
      if (T[i].k === 'end') fail(T[i].line, tx('a closing } is missing.'))
      list.push(statement())
    }
    i++
    scopes.pop()
    return { op: 'block', list }
  }
  function statement() {
    const line = T[i].line
    if (take('{')) return block()
    if (take(';')) return { op: 'many', list: [] }
    if (isType()) return declare()
    if (take('if')) {
      need('(')
      const c = expr()
      need(')')
      const a = statement()
      return { op: 'if', c, a, b: take('else') ? statement() : null }
    }
    if (take('while')) {
      need('(')
      const c = expr()
      need(')')
      return { op: 'loop', c, body: statement() }
    }
    if (take('for')) {
      need('(')
      scopes.push({})
      const first = is(';') ? (i++, null) : isType() ? declare() : { op: 'do', e: expr() }
      if (first?.op === 'do') need(';')
      const c = is(';') ? null : expr()
      need(';')
      const next = is(')') ? null : expr()
      need(')')
      const body = statement()
      scopes.pop()
      return { op: 'block', list: [first, { op: 'loop', c, next, body }].filter(Boolean) }
    }
    if (take('return')) {
      const e = is(';') ? null : expr()
      need(';')
      return { op: 'return', e }
    }
    for (const o of ['break', 'continue'])
      if (take(o)) {
        need(';')
        return { op: o }
      }
    const e = expr()
    need(';')
    return { op: 'do', e, line }
  }
  while (T[i].k !== 'end') {
    if (!isType()) fail(T[i].line, tx('"%1" does not belong here. Is a { or } in the wrong place?', T[i].v))
    /* a function has a name followed by ( */
    let k = i
    while (T[k].k === 'word') k++
    if (T[k + 1]?.v !== '(') {
      globals.push(declare())
      continue
    }
    const t = type(),
      n = name(),
      args = []
    need('(')
    scopes.push({})
    while (!is(')')) {
      const at = type(),
        an = name()
      scopes[scopes.length - 1][an] = { type: at }
      args.push({ name: an, type: at })
      if (!take(',')) break
    }
    need(')')
    need('{')
    funcs[n] = { args, body: block(), type: t }
    scopes.pop()
  }
  for (const f of ['setup', 'loop']) if (!funcs[f]) throw new Error(tx('The program needs a function called %1().', f))
  const check = (x) => {
    if (!x || typeof x !== 'object') return
    if (x.op === 'call' && !x.builtin) {
      const f = Object.hasOwn(funcs, x.name) && funcs[x.name]
      if (!f) fail(x.line, tx('there is no command called "%1". Check the spelling, also of capital letters.', x.name))
      if (f.args.length !== x.args.length)
        fail(x.line, tx('%1 needs %2 values, not %3.', x.name, f.args.length, x.args.length))
      x.type = f.type
    }
    Object.values(x).forEach(check)
  }
  check(funcs)
  check(globals)
  return { funcs, globals }
}

const STOP = Symbol(),
  NEXT = Symbol()
class Sketch {
  constructor(code, io) {
    this.io = io
    this.modes = {}
    this.now = 0
    this.wake = 0
    this.depth = 0
    const { funcs, globals } = compile(code)
    this.funcs = funcs
    this.vars = [{}]
    this.main = this.run(globals)
  }
  /* Move the program's own time forward. Every turn of a loop costs a little time, so nothing can hang the page. */
  tick(ms) {
    this.now += ms
    for (let n = 0; n < 20000 && this.wake <= this.now; n++) this.wake += this.main.next().value
    if (this.wake < this.now) this.now = this.wake
  }
  *run(globals) {
    for (const g of globals) yield* this.exec(g)
    yield* this.exec(this.funcs.setup.body)
    for (;;) {
      yield* this.exec(this.funcs.loop.body)
      yield 0.05
    }
  }
  find(n) {
    for (let k = this.vars.length - 1; k >= 0; k--) if (Object.hasOwn(this.vars[k], n)) return this.vars[k]
  }
  *exec(s) {
    switch (s.op) {
      case 'many':
        for (const x of s.list) yield* this.exec(x)
        return
      case 'block':
        this.vars.push({})
        try {
          for (const x of s.list) {
            const r = yield* this.exec(x)
            if (r) return r
          }
        } finally {
          this.vars.pop()
        }
        return
      case 'let': {
        let v = s.type === 'text' ? '' : 0
        if (s.size) {
          v = []
          for (const x of s.items || []) v.push(fit(yield* this.get(x), s.type))
          const size = yield* this.get(s.size)
          if (size > 1000) fail(s.line, tx('this list is too long for this board.'))
          while (v.length < size) v.push(0)
        } else if (s.init) v = fit(yield* this.get(s.init), s.type)
        this.vars[this.vars.length - 1][s.name] = v
        return
      }
      case 'do':
        yield* this.get(s.e)
        return
      case 'if':
        if (yield* this.get(s.c)) return yield* this.exec(s.a)
        return s.b ? yield* this.exec(s.b) : undefined
      case 'loop':
        while (!s.c || (yield* this.get(s.c))) {
          const r = yield* this.exec(s.body)
          if (r === STOP) break
          if (r && r !== NEXT) return r
          if (s.next) yield* this.get(s.next)
          yield 0.005
        }
        return
      case 'break':
        return STOP
      case 'continue':
        return NEXT
      case 'return':
        return { v: s.e ? yield* this.get(s.e) : 0 }
    }
  }
  *put(to, v) {
    v = fit(v, to.type)
    const box = this.find(to.name)
    if (to.op === 'var') box[to.name] = v
    else {
      const at = yield* this.get(to.at)
      this.inside(to, box[to.name], at)
      box[to.name][at] = v
    }
    return v
  }
  inside(e, list, at) {
    if (!Array.isArray(list)) fail(e.line, tx('"%1" is not a list.', e.name))
    if (!(at >= 0 && at < list.length))
      fail(
        e.line,
        tx('"%1" has %2 places, from 0 to %3. There is no place %4.', e.name, list.length, list.length - 1, at),
      )
  }
  *get(e) {
    switch (e.op) {
      case 'num':
        return e.v
      case 'var':
        return this.find(e.name)[e.name]
      case 'item': {
        const at = yield* this.get(e.at),
          list = this.find(e.name)[e.name]
        this.inside(e, list, at)
        return list[at]
      }
      case 'cast':
        return fit(yield* this.get(e.a), e.type)
      case 'un': {
        const v = yield* this.get(e.a)
        return e.o === '!' ? +!v : e.o === '-' ? -v : e.o === '~' ? ~v : v
      }
      case 'step': {
        const v = yield* this.get(e.a)
        yield* this.put(e.a, v + e.d)
        return e.after ? v : v + e.d
      }
      case 'set':
        return yield* this.put(e.to, yield* this.get(e.from))
      case 'if?':
        return yield* this.get((yield* this.get(e.c)) ? e.a : e.b)
      case 'bin': {
        const a = yield* this.get(e.a)
        if (e.o === '&&') return a ? +!!(yield* this.get(e.b)) : 0
        if (e.o === '||') return a ? 1 : +!!(yield* this.get(e.b))
        return math(e, a, yield* this.get(e.b))
      }
      case 'call': {
        const a = []
        for (const x of e.args) a.push(yield* this.get(x))
        if (e.builtin) return yield* this.builtin(e, a)
        const f = this.funcs[e.name]
        if (++this.depth > 50) fail(e.line, tx('%1 keeps calling itself.', e.name))
        const mine = this.vars
        this.vars = [mine[0], Object.fromEntries(f.args.map((p, i) => [p.name, fit(a[i], p.type)]))]
        const r = yield* this.exec(f.body)
        this.vars = mine
        this.depth--
        return r?.v == null ? 0 : fit(r.v, f.type)
      }
    }
  }
  *builtin(e, a) {
    const io = this.io,
      pin = () =>
        a[0] >= 0 && a[0] <= 19 && Number.isInteger(a[0]) ? a[0] : fail(e.line, tx('there is no pin %1.', a[0])),
      analog = () => (a[0] < 6 ? a[0] + 14 : a[0])
    switch (e.name) {
      case 'pinMode':
        if (typeof a[1] !== 'string') fail(e.line, tx('the second value must be INPUT, OUTPUT or INPUT_PULLUP.'))
        this.modes[pin()] = a[1]
        io.mode(a[0], a[1])
        return 0
      case 'digitalWrite':
        io.write(pin(), a[1] ? 1 : 0)
        return 0
      case 'digitalRead':
        return +(io.read(pin()) > 2.5)
      case 'analogWrite': {
        const v = Math.max(0, Math.min(255, a[1])) / 255
        this.modes[pin()] = 'out'
        io.mode(a[0], 'out')
        io.write(a[0], PWM_PINS.includes(a[0]) ? v : +(v >= 0.5))
        return 0
      }
      case 'analogRead':
        a[0] = analog()
        yield 0.1
        return Math.max(0, Math.min(1023, Math.round((io.read(pin()) / 5) * 1023)))
      case 'delay':
        yield Math.max(0, a[0])
        return 0
      case 'millis':
        return Math.floor(this.wake)
      case 'map':
        if (a[2] === a[1]) fail(e.line, tx('map needs two different numbers for the first range.'))
        return Math.trunc(((a[0] - a[1]) * (a[4] - a[3])) / (a[2] - a[1])) + a[3]
      case 'constrain':
        return Math.max(a[1], Math.min(a[2], a[0]))
      case 'abs':
        return Math.abs(a[0])
      case 'min':
        return Math.min(...a)
      case 'max':
        return Math.max(...a)
      case 'random': {
        const [lo, hi] = a.length > 1 ? a : [0, a[0]]
        return lo + Math.floor(Math.random() * Math.max(0, hi - lo))
      }
      case 'Serial.print':
      case 'Serial.println': {
        const v = a[0] ?? '',
          t = e.args[0]?.type === 'float' ? v.toFixed(2) : String(v)
        io.print(e.name === 'Serial.println' ? t + '\n' : t)
        yield 0.1
        return 0
      }
    }
    return 0
  }
}
function fit(v, type) {
  return type === 'int'
    ? Math.trunc(Number(v)) || 0
    : type === 'text'
      ? String(v)
      : typeof v === 'string'
        ? Number(v) || 0
        : v
}
function math(e, a, b) {
  switch (e.o) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '*':
      return a * b
    case '/':
      if (!b) fail(e.line, tx('you cannot divide by zero.'))
      return e.type === 'int' ? Math.trunc(a / b) : a / b
    case '%':
      if (!b) fail(e.line, tx('you cannot divide by zero.'))
      return a % b
    case '==':
      return +(a === b)
    case '!=':
      return +(a !== b)
    case '<':
      return +(a < b)
    case '>':
      return +(a > b)
    case '<=':
      return +(a <= b)
    case '>=':
      return +(a >= b)
    case '&':
      return a & b
    case '|':
      return a | b
    case '^':
      return a ^ b
    case '<<':
      return a << b
    case '>>':
      return a >> b
  }
}

export { compile, Sketch }
