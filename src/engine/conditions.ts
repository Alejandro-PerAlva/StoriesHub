import type { Flags } from './types'

// Mini evaluador seguro (sin eval): ident, 'str', número, true/false, ==, !=, &&, ||, !, ( )
type Tok = { t: 'id' | 'str' | 'num' | 'op'; v: string }

function lex(src: string): Tok[] {
  const out: Tok[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (/\s/.test(c)) { i++; continue }
    if (c === "'" || c === '"') {
      const j = src.indexOf(c, i + 1)
      if (j < 0) throw new Error('string sin cerrar: ' + src)
      out.push({ t: 'str', v: src.slice(i + 1, j) }); i = j + 1; continue
    }
    const two = src.slice(i, i + 2)
    if (['==', '!=', '&&', '||'].includes(two)) { out.push({ t: 'op', v: two }); i += 2; continue }
    if ('()!'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue }
    const m = /^[A-Za-z_][A-Za-z0-9_]*|^\d+/.exec(src.slice(i))
    if (!m) throw new Error('carácter inesperado en condición: ' + c)
    out.push({ t: /^\d/.test(m[0]) ? 'num' : 'id', v: m[0] }); i += m[0].length
  }
  return out
}

export function evalCond(src: string, flags: Flags): boolean {
  const toks = lex(src)
  let p = 0
  const peek = () => toks[p]
  const eat = (v?: string) => { const t = toks[p++]; if (v && t?.v !== v) throw new Error(`se esperaba ${v} en: ${src}`); return t }
  const val = (): string | number | boolean | undefined => {
    const t = eat()
    if (!t) throw new Error('condición incompleta: ' + src)
    if (t.t === 'str') return t.v
    if (t.t === 'num') return Number(t.v)
    if (t.v === 'true') return true
    if (t.v === 'false') return false
    if (t.t === 'id') return flags[t.v]
    throw new Error('valor inválido: ' + t.v)
  }
  const prim = (): boolean => {
    if (peek()?.v === '!') { eat(); return !prim() }
    if (peek()?.v === '(' ) { eat(); const r = or(); eat(')'); return r }
    const a = val()
    const n = peek()
    if (n && (n.v === '==' || n.v === '!=')) {
      eat(); const b = val()
      return n.v === '==' ? a === b || String(a) === String(b) : !(a === b || String(a) === String(b))
    }
    return Boolean(a)
  }
  const and = (): boolean => { let r = prim(); while (peek()?.v === '&&') { eat(); const b = prim(); r = r && b } return r }
  const or = (): boolean => { let r = and(); while (peek()?.v === '||') { eat(); const b = and(); r = r || b } return r }
  const res = or()
  if (p < toks.length) throw new Error('sobra texto en condición: ' + src)
  return res
}
