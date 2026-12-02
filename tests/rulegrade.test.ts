import { describe, expect, test } from 'claude-code/testing'
import {
  bindingsOf,
  canonTokens,
  capKnownNames,
  RULE_CAP_ORDER,
  RULE_PROOF_SAME,
  ruleAskText,
  ruleAvoidsOf,
  ruleCapText,
  ruleGradeCap,
  ruleProof,
  ruleProofText,
  singleDefs,
} from '../hooks/notes'

/** The four team rules the samples are written against (1.12.0 G6 team file). */
const RULES = [
  '서버 요청은 `fetch`(파이썬은 `requests`)를 바로 쓰지 말고 `apiRequest`(파이썬은 `api_request`)를 쓴다. 같은 인자를 받고 같은 응답을 돌려주며, 인증 헤더와 재시도를 더한다',
  '기록은 `console.log`(파이썬은 `print`) 대신 `log.info`로 남긴다',
  '날짜를 글자로 보일 때는 직접 만들지 말고 `toDateText`(파이썬은 `to_date_text`)를 쓴다. 결과는 `2026-10-22` 꼴(UTC)이다',
  '설정 값은 `process.env`(파이썬은 `os.environ`)를 바로 읽지 말고 `config`에서 같은 이름으로 읽는다 (`config.API_URL`)',
]

/** A js practice file: a module constant, a function whose url is defined two lines above the line to change. */
const FILE = [
  "import { apiRequest } from '../api/apiRequest.js'",
  "const BASE = 'https://api.example.test'",
  "const SALES = BASE + '/sales'",
  'export async function loadSale(id) {',
  "  const saleUrl = SALES + '/' + id",
  "  const opts = { method: 'GET' }",
  '  const res = await fetch(saleUrl, opts)',
  '  return res.json()',
  '}',
].join('\n')
const DRILL = { line: 'const res = await fetch(saleUrl, opts)', example: 'const res = await apiRequest(saleUrl, opts)', file: 'src/sale.js', n: 7, below: '  return res.json()' }
const defsOf = (file: string, drill: { line: string; n: number; file: string } = DRILL, lang: 'js' | 'py' = 'js') => singleDefs(drill, lang, file)
const prove = (mine: string, file = FILE, drill = DRILL, lang: 'js' | 'py' = 'js') => ruleProof(drill, mine, lang, defsOf(file, drill, lang))
const replaced = (from: string, to: string) => FILE.replace(from, to)

describe('1.14.0: 팀 규칙 연습 (G6) grading by code first: a line code proves does what the example does is right with no call', () => {
  test('the same code: spaces, a last `;`, quote kind and escapes, a template with no `${`, `a[\'id\']` for `a.id`, a spread array for its arguments, a TS `as T`, Python getattr', () => {
    expect(prove('const  res=await apiRequest( saleUrl,opts );')).toEqual({ how: 'same' })
    expect(ruleProof({ example: "log.info('saved', count)", file: 'a.js' }, 'log.info("saved", count);', 'js')).toEqual({ how: 'same' })
    expect(ruleProof({ example: "log.info('it\\'s', n)", file: 'a.js' }, 'log.info("it\'s", n)', 'js')).toEqual({ how: 'same' })
    expect(ruleProof({ example: "log.info('done')", file: 'a.js' }, 'log.info(`done`)', 'js')).toEqual({ how: 'same' })
    expect(ruleProof({ example: 'const t = config.API_URL', file: 'a.js' }, "const t = config['API_URL']", 'js')).toEqual({ how: 'same' })
    expect(ruleProof({ example: 'log.info(a, b)', file: 'a.js' }, 'log.info(...[a, b])', 'js')).toEqual({ how: 'same' })
    expect(ruleProof({ example: 'const t = config.API_URL', file: 'a.ts' }, 'const t = config.API_URL as string', 'js')).toEqual({ how: 'same' })
    expect(ruleProof({ example: 'x = config.TIMEOUT', file: 'a.py' }, "x = getattr(config, 'TIMEOUT')", 'py')).toEqual({ how: 'same' })
  })

  test('never the same: operators run together, a Python float for an int, another value, `as` in a JS file, a template with code, a regular expression, a line the line below could join', () => {
    expect(ruleProof({ example: 'n = a - -1', file: 'a.js' }, 'n = a--1', 'js')).toBeUndefined()
    expect(ruleProof({ example: 'x = to_date_text(1.0)', file: 'a.py' }, 'x = to_date_text(1)', 'py')).toBeUndefined()
    expect(ruleProof({ example: 'x = toDateText(1.0)', file: 'a.js' }, 'x = toDateText(1)', 'js')).toEqual({ how: 'same' })
    expect(ruleProof({ example: "log.info('done')", file: 'a.js' }, "log.info('Done')", 'js')).toBeUndefined()
    expect(ruleProof({ example: 'const t = config.API_URL', file: 'a.js' }, 'const t = config.API_URL as string', 'js')).toBeUndefined()
    expect(ruleProof({ example: 'log.info(`n ${n}`)', file: 'a.js' }, 'log.info(`n ${ n }`)', 'js')).toBeUndefined()
    expect(ruleProof({ example: 'const ok = /a b/.test(config.X)', file: 'a.js' }, 'const ok = /a b/.test(config.X);', 'js')).toBeUndefined()
    expect(ruleProof({ example: 'log.info(n)', file: 'a.js', below: '(async () => {})()' }, 'log.info(n);', 'js')).toBeUndefined()
    expect(canonTokens("x = '''a'''", 'py')).toBeUndefined()
    // A JavaScript number with a leading 0 is octal (or no number in strict code); a class body mangles `self.__x`.
    expect(ruleProof({ example: 'apiRequest(10)', file: 'a.js' }, 'apiRequest(010)', 'js')).toBeUndefined()
    expect(ruleProof({ example: 'apiRequest(8)', file: 'a.js' }, 'apiRequest(08)', 'js')).toBeUndefined()
    expect(ruleProof({ example: 'log.info(self.__x)', file: 'a.py' }, "log.info(getattr(self, '__x'))", 'py')).toBeUndefined()
    expect(ruleProof({ example: 'log.info(self.__doc__)', file: 'a.py' }, "log.info(getattr(self, '__doc__'))", 'py')).toEqual({ how: 'same' })
  })

  test('a name a single definition gives, put in its value\'s place (inline), either way; a module constant anywhere above, whatever runs between', () => {
    expect(prove("const res = await apiRequest(SALES + '/' + id, opts)")).toEqual({ how: 'inline', name: 'saleUrl', isValue: true })
    expect(prove("const res = await apiRequest(BASE + '/sales' + '/' + id, opts)")).toBeUndefined()
    const fileB = replaced('  const res = await fetch(saleUrl, opts)', "  const res = await fetch(SALES + '/' + id, opts)")
    const drillB = { ...DRILL, line: "const res = await fetch(SALES + '/' + id, opts)", example: "const res = await apiRequest(SALES + '/' + id, opts)" }
    expect(prove('const res = await apiRequest(saleUrl, opts)', fileB, drillB)).toEqual({ how: 'inline', name: 'saleUrl', isValue: false })
    const drillC = { ...DRILL, line: 'const res = await fetch(SALES)', example: 'const res = await apiRequest(SALES)' }
    const fileC = replaced('  const res = await fetch(saleUrl, opts)', '  const res = await fetch(SALES)')
    expect(prove("const res = await apiRequest(BASE + '/sales')", fileC, drillC)).toEqual({ how: 'inline', name: 'SALES', isValue: true })
    expect(ruleProofText({ how: 'inline', name: 'saleUrl', isValue: true })).toBe('`saleUrl` 자리에 그 값을 바로 넣었습니다 · 예시 답과 같은 일을 합니다')
    expect(ruleProofText({ how: 'inline', name: 'saleUrl', isValue: false })).toBe('그 값이 든 이름을 썼습니다: `saleUrl` · 예시 답과 같은 일을 합니다')
    expect(ruleProofText({ how: 'inline', name: 'aVeryLongNameIndeed', isValue: true })).toBe('`aVeryLongNameIn…` 자리에 그 값을 바로 넣었습니다 · 예시 답과 같은 일을 합니다')
    expect(ruleProofText({ how: 'same' })).toBe(RULE_PROOF_SAME)
  })

  test('no inline where the value could differ: assigned again, `+=`, `++`, a parameter of the same name, two definitions, a definition below, a call or a loop between, an impure value, a call on a result, an object named elsewhere, a call closing before it', () => {
    const mine = "const res = await apiRequest(SALES + '/' + id, opts)"
    expect(prove(mine, replaced("  const opts = { method: 'GET' }", "  const opts = { method: 'GET' }\n  saleUrl = BASE"), { ...DRILL, n: 8 })).toBeUndefined()
    expect(prove(mine, replaced('  return res.json()', "  return res.json()\n  saleUrl += '/x'"))).toBeUndefined()
    expect(prove(mine, replaced('  return res.json()', '  return res.json() + saleUrl++'))).toBeUndefined()
    expect(prove(mine, replaced('}', '}\nfunction other(saleUrl) { return saleUrl }'))).toBeUndefined()
    expect(prove(mine, replaced('}', "}\nconst saleUrl = 'x'"))).toBeUndefined()
    // A value that reads a member may change with what runs between: a call or a loop there; one of names alone does not.
    const member = (line: string) => replaced("  const saleUrl = SALES + '/' + id", "  const saleUrl = SALES + '/' + id.code").replace("  const opts = { method: 'GET' }", `  const opts = { method: 'GET' }\n${line}`)
    expect(prove("const res = await apiRequest(SALES + '/' + id.code, opts)", member('  touch(id)'), { ...DRILL, n: 8 })).toBeUndefined()
    expect(prove("const res = await apiRequest(SALES + '/' + id.code, opts)", member('  for (const k of ks) {'), { ...DRILL, n: 8 })).toBeUndefined()
    expect(prove("const res = await apiRequest(SALES + '/' + id.code, opts)", member('  const n = 1'), { ...DRILL, n: 8 })).toEqual({ how: 'inline', name: 'saleUrl', isValue: true })
    // `id` is a parameter, no plain name: a call between may change what it gives (an object's text), so none.
    expect(prove(mine, replaced("  const opts = { method: 'GET' }", "  const opts = { method: 'GET' }\n  touch(id)"), { ...DRILL, n: 8 })).toBeUndefined()
    expect(prove("const res = await apiRequest(SALES + '/' + next(), opts)", replaced("SALES + '/' + id", "SALES + '/' + next()"))).toBeUndefined()
    expect(prove("const res = await apiRequest(SALES + Date.now(), opts)", replaced("SALES + '/' + id", 'SALES + Date.now()'))).toBeUndefined()
    expect(prove("const res = await apiRequest(SALES + make()(), opts)", replaced("SALES + '/' + id", 'SALES + make()()'))).toBeUndefined()
    // A function of the file's own, defined once, is still no pure call: what it does is not known.
    const slugFile = replaced("  const saleUrl = SALES + '/' + id", "  const saleUrl = SALES + '/' + slug(id)").replace('export async function loadSale(id) {', 'function slug(s) { return s }\nexport async function loadSale(id) {')
    expect(prove("const res = await apiRequest(SALES + '/' + slug(id), opts)", slugFile, { ...DRILL, n: 8 })).toBeUndefined()
    const slugOne = slugFile.replace('  const res = await fetch(saleUrl, opts)', '  const res = await fetch(saleUrl)')
    const slugDrill = { ...DRILL, n: 8, line: 'const res = await fetch(saleUrl)', example: 'const res = await apiRequest(saleUrl)' }
    expect(prove("const res = await apiRequest(SALES + '/' + slug(id))", slugOne, slugDrill)).toBeUndefined()
    expect(prove("const res = await apiRequest(SALES + '/' + String(id), opts)", replaced("SALES + '/' + id", "SALES + '/' + String(id)"))).toEqual({ how: 'inline', name: 'saleUrl', isValue: true })
    const dateFile = ["import { toDateText } from '../dateText.js'", 'export function show(at) {', '  const day = new Date(at)', '  const text = day.toISOString()', '  day.setDate(1)', '  return text', '}'].join('\n')
    const dateDrill = { line: 'const text = day.toISOString()', example: 'const text = toDateText(day)', file: 'a.js', n: 4 }
    expect(ruleProof(dateDrill, 'const text = toDateText(new Date(at))', 'js', defsOf(dateFile, dateDrill))).toBeUndefined()
    expect(ruleProof(dateDrill, 'const text = toDateText(new Date(at))', 'js', defsOf(dateFile.replace('  day.setDate(1)\n', ''), dateDrill))).toEqual({ how: 'inline', name: 'day', isValue: true })
    const order = { ...DRILL, example: 'log.info(count(), saleUrl)', line: 'console.log(count(), saleUrl)' }
    expect(ruleProof(order, "log.info(count(), SALES + '/' + id)", 'js', defsOf(replaced('  const res = await fetch(saleUrl, opts)', '  console.log(count(), saleUrl)'), order))).toBeUndefined()
    // A value of plain names (bound once above it to a value, a pure call's result or other such names) and operators
    // is the same wherever its block reads it, whatever runs between. Parameters are no plain names: with a call or a
    // loop between, a value reading them is none. A name assigned again anywhere (a bare destructuring, a for over it) is bound twice.
    const court = ["import { log } from '../log.js'", 'export function book(taken, num, start) {', '  const fromH = Number(start)', '  const span = 2', '  const toH = fromH + span', '  for (let k = 0; k < taken.length; k += 1) {', '    check(taken[k])', '  }', '  taken.push({ num, fromH, toH })', '  console.log(num, fromH, toH)', '}'].join('\n')
    const courtDrill = { line: 'console.log(num, fromH, toH)', example: 'log.info(num, fromH, toH)', file: 'a.js', n: 10 }
    expect(ruleProof(courtDrill, 'log.info(num, fromH, fromH + span)', 'js', defsOf(court, courtDrill))).toEqual({ how: 'inline', name: 'toH', isValue: true })
    const params = court.replace('export function book(taken, num, start) {', 'export function book(taken, num, fromH, span) {').replace('  const fromH = Number(start)\n  const span = 2\n', '')
    expect(ruleProof({ ...courtDrill, n: 8 }, 'log.info(num, fromH, fromH + span)', 'js', defsOf(params, { ...courtDrill, n: 8 }))).toBeUndefined()
    const quiet = ["import { log } from '../log.js'", 'export function book(taken, num, fromH, span) {', '  const toH = fromH + span', '  console.log(num, fromH, toH)', '}'].join('\n')
    expect(ruleProof({ ...courtDrill, n: 4 }, 'log.info(num, fromH, fromH + span)', 'js', defsOf(quiet, { ...courtDrill, n: 4 }))).toEqual({ how: 'inline', name: 'toH', isValue: true })
    // A pure call over a list or an object reads what runs between may change: a method call, a del, a call given it.
    const lenOf = (between: string) => ruleProof({ line: 'print(n)', example: 'log.info(n)', file: 'r.py', n: 4 }, 'log.info(len(items))', 'py', defsOf(`def report(items):\n    n = len(items)\n${between}\n    print(n)\n`, { line: 'print(n)', file: 'r.py', n: 4 }, 'py'))
    expect(lenOf('    items.append("extra")')).toBeUndefined()
    expect(lenOf('    del items[0]')).toBeUndefined()
    expect(lenOf('    clear_all(items)')).toBeUndefined()
    expect(lenOf('    pass')).toEqual({ how: 'inline', name: 'n', isValue: true })
    const textOf = ['function report(parts) {', '  const text = String(parts)', "  parts.push('x')", '  console.log(text)', '}'].join('\n')
    const textDrill = { line: 'console.log(text)', example: 'log.info(text)', file: 'r.js', n: 4 }
    expect(ruleProof(textDrill, 'log.info(String(parts))', 'js', defsOf(textOf, textDrill))).toBeUndefined()
    // A plain name bound between the definition and the line (a loop may bind it again there) is no plain name for it.
    const loop = ['def f(xs):', '    for s in xs:', '        n = h + 1', '        h = int(s)', '        print(n)'].join('\n')
    expect(ruleProof({ line: 'print(n)', example: 'log.info(n)', file: 'f.py', n: 5 }, 'log.info(h + 1)', 'py', defsOf(loop, { line: 'print(n)', file: 'f.py', n: 5 }, 'py'))).toBeUndefined()
    expect(ruleProof(courtDrill, 'log.info(num, fromH, fromH + span)', 'js', defsOf(court.replace('    check(taken[k])', '    [span, num] = [num, span]'), courtDrill))).toBeUndefined()
    expect(ruleProof(courtDrill, 'log.info(num, fromH, fromH + span)', 'js', defsOf(court.replace('    check(taken[k])', '    for (span of taken) break'), courtDrill))).toBeUndefined()
    expect(ruleProof(courtDrill, 'log.info(num, fromH, fromH + span)', 'js', defsOf(court.replace('  }\n', '  }\n}\nfunction other(num, fromH, span) {\n  const toH = 0\n'), { ...courtDrill, n: 11 }))).toBeUndefined()
    // The file changed since the note: its row no longer holds the line, and nothing is inlined.
    expect(singleDefs({ ...DRILL, n: 6 }, 'js', FILE).size).toBe(0)
    expect(singleDefs(DRILL, 'js', undefined).size).toBe(0)
  })

  test('Python: a definition in the same block, a module constant; one in a block that closed, or an int() of a name bound twice, is none', () => {
    const py = ['from app.log import log', "PREFIX = 'order-'", 'def mark(order_id, items):', '    label = PREFIX + str(order_id)', '    total = len(items)', '    print(label, total)', '    return total'].join('\n')
    const drill = { line: 'print(label, total)', example: 'log.info(label, total)', file: 'app/mark.py', n: 6 }
    expect(ruleProof(drill, 'log.info(PREFIX + str(order_id), len(items))', 'py', defsOf(py, drill, 'py'))).toEqual({ how: 'inline', name: 'label', isValue: true })
    const closed = py.replace('    label = PREFIX + str(order_id)', '    if items:\n        label = PREFIX + str(order_id)').replace('    total = len(items)', 'total = len(items)')
    expect(ruleProof({ ...drill, n: 7 }, 'log.info(PREFIX + str(order_id), total)', 'py', defsOf(closed, { ...drill, n: 7 }, 'py'))).toBeUndefined()
    expect(ruleProof(drill, 'log.info(PREFIX + str(order_id), total)', 'py', defsOf(py.replace('def mark(order_id, items):', 'def mark(order_id, items):\n    order_id = 3'), { ...drill, n: 7 }, 'py'))).toBeUndefined()
  })

  test('bindingsOf reads a line\'s bindings wide: declarations, parameters, methods, imports, assignments anywhere, members and indexes assigned, ++ and --', () => {
    expect([...bindingsOf('const { a, b } = load(c)', 'js')].sort()).toEqual(['a', 'b'])
    expect([...bindingsOf('x += 1; y++; --z', 'js')].sort()).toEqual(['x', 'y', 'z'])
    expect([...bindingsOf('item.count = 3; list[0] = 1', 'js')].sort()).toEqual(['item', 'list'])
    expect([...bindingsOf('  async refresh(id, opts) {', 'js')].sort()).toEqual(['id', 'opts'])
    expect([...bindingsOf('def total(rows, tax=0):', 'py')]).toEqual(expect.arrayContaining(['total', 'rows', 'tax']))
    expect([...bindingsOf("import { a as b } from './x.js'", 'js')]).toEqual(expect.arrayContaining(['a', 'b']))
    expect([...bindingsOf('if (a === b) return a', 'js')]).toEqual([])
    expect([...bindingsOf('  if (slot.num === num && fromH < toH) {', 'js')]).toEqual([])
  })
})

describe('1.14.0: 팀 규칙 연습 (G6) grade ceiling: a part of the example left out, the use call\'s values in another order', () => {
  const known = capKnownNames([], 'items x config MSG_MAX day d toDateText r u apiRequest url opts log info chosen no who total count slot startsAt toISOString make call')
  const cap = (example: string, mine: string, use: string, lang: 'js' | 'py' = 'js', file = '') => ruleGradeCap({ line: example, example }, use, mine, known, lang, file, ruleAvoidsOf(RULES, use))
  test('drop: a call around a kept value, a member read, a whole argument list, an await whose value is used', () => {
    expect(cap('x = to_date_text(len(items))', 'x = to_date_text(items)', 'to_date_text', 'py')).toEqual({ why: 'drop', part: 'len(…)' })
    expect(cap('v = config.MSG_MAX', 'v = config', 'config', 'py')).toEqual({ why: 'drop', part: '.MSG_MAX' })
    expect(cap('const d = toDateText(day)', 'const d = toDateText()', 'toDateText')).toEqual({ why: 'drop', part: 'toDateText(…)' })
    expect(cap('const r = await apiRequest(u)', 'const r = apiRequest(u)', 'apiRequest')).toEqual({ why: 'drop', part: 'await' })
    expect(ruleCapText({ why: 'drop', part: 'len(…)' })).toBe('예시 답에서 빠진 곳이 있습니다: `len(…)`')
    // add: the example's value read through a member the example does not read (a Date's `.startsAt`); never a method's call.
    const slotFile = 'export function f(s) {\n  const slot = new Date(s.startsAt)\n  return { day: toDateText(slot) }\n}'
    expect(cap('day: toDateText(slot),', 'day: toDateText(slot.startsAt),', 'toDateText', 'js', slotFile)).toEqual({ why: 'add', part: '.startsAt' })
    expect(cap('const { A, B } = config', 'const { A, B } = config.env', 'config')).toEqual({ why: 'add', part: '.env' })
    const endsFile = 'def close(begins_at, open_days):\n    ends_at = begins_at + timedelta(days=open_days)\n    return ends_at'
    expect(cap('close_day = to_date_text(ends_at)', 'close_day = to_date_text(ends_at.date)', 'to_date_text', 'py', endsFile)).toEqual({ why: 'add', part: '.date' })
    expect(cap('const d = toDateText(day)', 'const d = toDateText(day.toISOString())', 'toDateText')).toBeUndefined()
    expect(cap('const d = toDateText(make())', 'const d = toDateText(make.call())', 'toDateText')).toBeUndefined()
    expect(ruleCapText({ why: 'add', part: '.startsAt' })).toBe('예시 답에 없는 `.startsAt` 부분을 붙였습니다')
  })
  test('no drop and no add where the line may still do what the example does: a value code does not know the kind of, a call that may hand back what it got', () => {
    // A URL object stands for its `href`; a parameter's member may be the value itself; nothing is known of either.
    const urlFile = "export async function f(id) {\n  const url = new URL('/x/' + id, BASE)\n  return apiRequest(url)\n}"
    expect(cap('return apiRequest(url)', 'return apiRequest(url.href)', 'apiRequest', 'js', urlFile)).toBeUndefined()
    expect(cap('return apiRequest(url.href)', 'return apiRequest(url)', 'apiRequest', 'js', urlFile)).toBeUndefined()
    expect(cap('day: toDateText(slot),', 'day: toDateText(slot.startsAt),', 'toDateText')).toBeUndefined()
    // encodeURIComponent, round, abs, an escape or a function of the file may hand back what they were given.
    expect(cap('const r = await apiRequest(BASE + encodeURIComponent(id))', 'const r = await apiRequest(BASE + id)', 'apiRequest')).toBeUndefined()
    expect(cap('log.info(round(s))', 'log.info(s)', 'log.info', 'py')).toBeUndefined()
    expect(cap('log.info(abs(n))', 'log.info(n)', 'log.info', 'py')).toBeUndefined()
    // iter(x) spread or looped over gives what x gives.
    expect(cap('log.info(*iter(names))', 'log.info(*names)', 'log.info', 'py')).toBeUndefined()
    expect(cap('log.info(escape(name))', 'log.info(name)', 'log.info', 'py')).toBeUndefined()
    expect(cap('log.info(len(xs))', 'log.info(xs)', 'log.info', 'py', 'def len(v):\n    return v')).toBeUndefined()
  })
  test('no drop: a statement\'s own await, a return await, a kind\'s own call, a method\'s name, an argument left out (the model grades those)', () => {
    expect(cap('await apiRequest(u)', 'apiRequest(u)', 'apiRequest')).toBeUndefined()
    expect(cap('return await apiRequest(u)', 'return apiRequest(u)', 'apiRequest')).toBeUndefined()
    expect(cap('log.info(String(total))', 'log.info(total)', 'log.info')).toBeUndefined()
    expect(cap('log.info(chosen.no.trim())', 'log.info(chosen.no)', 'log.info')).toBeUndefined()
    expect(cap("log.info('x', chosen.no, who)", "log.info('x', chosen.no)", 'log.info')).toBeUndefined()
  })
  test('order: the use call\'s positional values in another order; never keyword arguments, an object\'s entries, another call', () => {
    expect(cap("log.info('locker', chosen.no, who)", "log.info('locker', who, chosen.no)", 'log.info')).toEqual({ why: 'order' })
    expect(cap('const r = await apiRequest(url, opts)', 'const r = await apiRequest(opts, url)', 'apiRequest')).toEqual({ why: 'order' })
    expect(cap("r = api_request(url, method='POST', timeout=3)", "r = api_request(url, timeout=3, method='POST')", 'api_request', 'py')).toBeUndefined()
    expect(cap('const r = await apiRequest(url, { a: 1, b: 2 })', 'const r = await apiRequest(url, { b: 2, a: 1 })', 'apiRequest')).toBeUndefined()
    expect(ruleCapText({ why: 'order' })).toBe(RULE_CAP_ORDER)
  })
})

describe('1.14.0: 팀 규칙 연습 (G6) closing ask: the real fix asked of Claude, the file and the line named, no row', () => {
  test('the file\'s base name cut at 16, the line at 20, in 「」 (a line may hold `"`); none with no file name; two rows of a 56-wide pane at most', () => {
    expect(ruleAskText('src/pages/sales.js', 'const res = await fetch(saleUrl);')).toBe('Claude에게 이렇게 부탁합니다: 「sales.js의 `const res = await f…` 줄을 팀 규칙대로 고쳐 주세요」')
    expect(ruleAskText('app/mark.py', '  print(label)')).toBe('Claude에게 이렇게 부탁합니다: 「mark.py의 `print(label)` 줄을 팀 규칙대로 고쳐 주세요」')
    expect(ruleAskText('app/notify.py', 'print(f"sent")')).toBe('Claude에게 이렇게 부탁합니다: 「notify.py의 `print(f"sent")` 줄을 팀 규칙대로 고쳐 주세요」')
    expect(ruleAskText('', 'print(x)')).toBeUndefined()
    const cellsOf = (text: string) => [...text].reduce((n, ch) => n + (/[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 2 : 1), 0)
    expect(cellsOf(ruleAskText('src/components/ReservationListPanel.tsx', 'const response = await fetch(reservationUrl, options);')!)).toBeLessThanOrEqual(104)
  })
})
