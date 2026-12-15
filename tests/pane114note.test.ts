// 1.14.0 (패널 개편 k, part 2): the note's own views. The note with its practice opened inside its 직접 해 보기
// section, one primary (t while the practice is not over), w apart and on two presses, the questions folded past
// two, the 바뀐 코드 view starting with its numbers (side by side in a wide pane), and the concepts view's rows.
// Display only: nothing here asks a model differently or stores anything new.

import { expect, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import { EDIT_A, NOW, PANE_PROPS, ROUTE_EXAMPLE, ROUTE_HELLO, ROUTE_NOTE, busyMark, cells, expectBusy, finish, keyLineOf, pane, rewrite, scrollsOf, start, turn, world } from './flowkit'

const DAY = 86_400_000
const WRITE_HELLO = { tool: 'Write', tool_use_id: 'h1', file_path: '/proj/src/hello.js', content: ROUTE_HELLO } as const
/** A Claude Code that takes every prop the frame draws with. */
const NEW = '2.1.340'

type Drawn = { type?: string; props?: Record<string, unknown>; children?: unknown[] }
/** Every element of a drawing in document order. */
function walk(node: unknown, out: Drawn[] = []): Drawn[] {
  if (!node || typeof node !== 'object') return out
  const one = node as Drawn
  out.push(one)
  for (const child of one.children ?? []) walk(child, out)
  return out
}
/** The keys of a drawing, in order. */
const keysOf = (tree: unknown) => walk(tree).flatMap(one => (typeof one.props?.key === 'string' ? [one.props.key] : []))

/** The practice note written (ROUTE_NOTE on hello.js); the world and the note's id. */
async function practiceNote($: Engine, on: Parameters<typeof world>[0]) {
  const store = new Map<string, unknown>()
  const w = world(on, 'ok', null, true, store)
  await start($)
  w.answer = ROUTE_NOTE
  await turn($, () => $.tool.call(WRITE_HELLO))
  await finish(w)
  const id = (store.get('history') as Record<string, { notes: { id: string }[] }>)['/proj']!.notes.at(-1)!.id
  return { w, id, store }
}

test('w on a written note: the first press arms it and says so in place of the key line, the second writes it again; six seconds on it lapses', async ($, on) => {
  const w = world(on)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  const keys = await keyLineOf(ui)
  await ui.press({ key: 'write' })
  await w.clock.settle()
  expect(w.models).toHaveLength(1)
  const armed = (await ui.find({ key: 'key-line' }))!
  expect(armed.text).toBe('w를 한 번 더 누르면 Claude가 노트를 새로 씁니다')
  expect(await ui.find({ type: 'Text', text: 'w를 한 번 더 누르면 Claude가 노트를 새로 씁니다' })).toMatchObject({ props: { color: 'yellow' } })
  // Six seconds on, the first press is gone: the key line is back, and one more press only arms again.
  await w.clock.advance(6_001)
  expect(await keyLineOf(ui)).toBe(keys)
  await ui.press({ key: 'write' })
  await w.clock.settle()
  expect(w.models).toHaveLength(1)
  await ui.press({ key: 'write' })
  await w.clock.settle()
  expect(w.models).toHaveLength(2)
  expect(await keyLineOf(ui)).toBe(keys)
  await ui.unmount()
  // Off the terminal there is no key line: the armed line stands under the button.
  const desktop = await pane($, 'desktop')
  await desktop.press({ key: 'write' })
  const drawn = keysOf(await desktop.drawn())
  expect(await desktop.find({ type: 'Text', text: 'w를 한 번 더 누르면 Claude가 노트를 새로 씁니다' })).toBeDefined()
  expect(drawn.indexOf('write')).toBeGreaterThan(drawn.indexOf('share'))
  await rewrite(desktop)
  await w.clock.settle()
  expect(w.models).toHaveLength(3)
  await desktop.unmount()
})

test('a note still to write keeps its one-press w: the footer\'s primary writes it at once', { options: { autoNote: false } }, async ($, on) => {
  const w = world(on)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  await ui.press({ key: 'write' })
  await w.clock.settle()
  expect(w.models).toHaveLength(1)
  expect(await ui.find({ type: 'Text', text: /한 번 더 누르면/ })).toBeUndefined()
  await ui.unmount()
})

test('the practice opens inside the note\'s 직접 해 보기 section; t is the one primary until it is over, h before the first try uses it as 모르겠어요 does', async ($, on) => {
  const { w, id } = await practiceNote($, on)
  const ui = await pane($)
  // Before t: one dim line where it opens, right under the section, before what comes after the note.
  const here = (await ui.find({ type: 'Text', text: '아래 직접 해 보기를 누르면 여기서 바로 고쳐 봅니다' }))!
  expect(here.props.dimColor).toBe(true)
  const before = JSON.stringify(await ui.drawn())
  expect(before.indexOf('### 직접 해 보기 · hello.js')).toBeLessThan(before.indexOf('아래 직접 해 보기를 누르면'))
  expect(before.indexOf('아래 직접 해 보기를 누르면')).toBeLessThan(before.indexOf('새로 배운 개념:'))
  // One primary: t, plain with its words bold inside.
  const primaries = (await ui.findAll({ type: 'Button' })).filter(one => one.props.variant === 'primary')
  expect(primaries.map(one => one.key)).toEqual(['note-drill'])
  expect(primaries[0]!.props.plain).toBe(true)
  await ui.press({ key: 'note-drill' })
  expect(await ui.find({ type: 'Text', text: '아래 직접 해 보기를 누르면' })).toBeUndefined()
  const keys = keysOf(await ui.drawn())
  // The field, then h right under it, all before the note's concepts and the question field.
  expect(keys.indexOf(`drill-${id}`)).toBeLessThan(keys.indexOf('note-drill-hint'))
  expect(keys.indexOf('note-drill-hint')).toBeLessThan(keys.indexOf('note-minor'))
  expect(keys.indexOf('note-drill-hint')).toBeLessThan(keys.indexOf(`ask-${id}`))
  const block = walk(await ui.drawn()).find(one => one.props?.key === `drill-${id}`)
  expect(block?.props?.marginLeft).toBe(2)
  expect(await ui.find({ type: 'Text', text: '연습이라 내 파일은 바뀌지 않습니다' })).toMatchObject({ props: { dimColor: true } })
  const hint = (await ui.find({ type: 'Button', key: 'note-drill-hint' }))!
  expect(hint.props).toMatchObject({ hotkey: 'h', label: '힌트 보기 (첫 기회를 씁니다)' })
  expect(await ui.find({ type: 'Text', text: '막히면 ' })).toMatchObject({ props: { dimColor: true } })
  // h: the hint with no model call, the first try used, as typing 모르겠어요 is.
  await ui.press({ key: 'note-drill-hint' })
  await w.clock.settle()
  expect(w.models).toHaveLength(1)
  expect(await ui.find({ type: 'Text', text: '힌트를 보고 한 번 더 고쳐 보세요' })).toMatchObject({ props: { color: 'yellow' } })
  expect(await ui.find({ type: 'Markdown', text: /^\*\*힌트:\*\* / })).toBeDefined()
  expect(await ui.find({ type: 'Button', key: 'note-drill-hint' })).toBeUndefined()
  expect((await ui.find({ type: 'Button', key: 'note-drill-answer' }))?.props).toMatchObject({ hotkey: 'a', label: '예시 답 보기' })
  // Right on the try again: over, said in the pane's words, and no primary left in the row.
  await ui.input({ key: `drill-${id}-again`, text: ROUTE_EXAMPLE })
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: /^✓ (두 번째에 )?해냈습니다$/ })).toMatchObject({ props: { color: 'green' } })
  expect((await ui.findAll({ type: 'Button' })).filter(one => one.props.variant === 'primary')).toEqual([])
  expect((await ui.find({ type: 'Button', key: 'note-drill' }))?.props.variant).toBeUndefined()
  await ui.unmount()
})

test('h keeps the first try as 모르겠어요 typed in the field keeps it: no call, the hint to read', async ($, on) => {
  const pressed = await (async () => {
    const { w, store } = await practiceNote($, on)
    const ui = await pane($)
    await ui.press({ key: 'note-drill' })
    await ui.press({ key: 'note-drill-hint' })
    await w.clock.settle()
    await ui.unmount()
    return (store.get('history') as Record<string, { notes: { drill?: unknown }[] }>)['/proj']!.notes.at(-1)!.drill
  })()
  expect(pressed).toMatchObject({ firstTry: { mine: '모르겠어요', verdict: 'wrong', feedback: '', nudge: '할 일과 확인을 다시 읽고, 이 줄에서 바꿀 곳 한 군데를 찾아보세요' } })
})

test('questions under a note: past two the earlier ones fold under 앞 질문 N개 보기, nothing stored for it', async ($, on) => {
  const w = world(on)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  const field = String((await ui.find({ type: 'Input' }))!.props.key)
  for (const n of [1, 2, 3]) {
    w.answer = `답 ${n}`
    await ui.input({ key: field, text: `질문 ${n}` })
    await w.clock.settle()
  }
  expect(await ui.find({ type: 'Text', text: '질문과 답' })).toMatchObject({ props: { dimColor: true } })
  expect(await ui.find({ type: 'Text', text: '질문 · 질문 1' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: '질문 · 질문 3' })).toBeDefined()
  const more = (await ui.find({ type: 'Button', key: 'qa-more' }))!
  expect(more.props).toMatchObject({ label: '앞 질문 1개 보기', dimColor: true })
  expect(more.props.hotkey).toBeUndefined()
  const stored = w.store.size
  await ui.press({ key: 'qa-more' })
  expect(await ui.find({ type: 'Text', text: '질문 · 질문 1' })).toBeDefined()
  expect((await ui.find({ type: 'Button', key: 'qa-more' }))?.props.label).toBe('앞 질문 접기')
  await ui.press({ key: 'qa-more' })
  expect(await ui.find({ type: 'Text', text: '질문 · 질문 1' })).toBeUndefined()
  expect(w.store.size).toBe(stored)
  // The questions sit under the note, before c and w.
  const keys = keysOf(await ui.drawn())
  expect(keys.indexOf('qa')).toBeLessThan(keys.indexOf('note-minor'))
  await ui.unmount()
})

test('an empty question in a framed pane: its red line is in the fixed footer over the field, so nothing scrolls to it', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  const field = String((await ui.find({ type: 'Input' }))!.props.key)
  await ui.input({ key: field, text: '' })
  await w.clock.settle()
  const top = ((await ui.drawn()) as Drawn).children as Drawn[]
  const at = top.findIndex(one => String(one.props?.key ?? '').startsWith('ask-error-'))
  expect(at).toBeGreaterThan(-1)
  expect(top[at + 1]!.props?.key).toBe(field)
  expect(scrollsOf(w).filter(one => one.key.startsWith('ask-error-'))).toEqual([])
  await ui.unmount()
})

test('while an answer is written a moving mark stands in the field\'s place, and e and r go dim', async ($, on) => {
  const w = world(on)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  w.model = 'hold'
  const ui = await pane($)
  await ui.press({ key: 'easier' })
  await w.clock.settle()
  await expectBusy(ui, '답을 쓰는 중입니다')
  expect(await ui.find({ type: 'Input' })).toBeUndefined()
  expect((await ui.find({ type: 'Button', key: 'trace' }))?.props.dimColor).toBe(true)
  w.release()
  await w.clock.settle()
  await ui.unmount()
})

test('바뀐 코드: its numbers first, each file on one line, the marks said once at the end; side by side from 100 columns', async ($, on) => {
  const w = world(on)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  await ui.press({ key: 'view-split' })
  const tree = await ui.drawn()
  const texts = walk(tree).filter(one => one.type === 'Text')
  expect(await ui.find({ type: 'Text', text: /^파일 1개 · \+1 −1$/ })).toMatchObject({ props: { dimColor: true } })
  expect(await ui.find({ type: 'Text', text: 'src/a.ts · 수정 · +1 −1' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /바뀐 줄은/ })).toBeUndefined()
  // The note's own lines are the note's: none over the code here.
  expect(walk(tree).some(one => one.type === 'Markdown')).toBe(false)
  const legend = await ui.findAll({ type: 'Text', text: '− 바뀌기 전 줄 · + 바뀐 뒤 줄 · 굵은 낱말이 바뀐 곳' })
  expect(legend).toHaveLength(1)
  expect(texts.length).toBeGreaterThan(0)
  expect(walk(tree).some(one => one.props?.width === '50%')).toBe(false)
  await ui.unmount()
  // The view stays 바뀐 코드 for the next pane.
  const wide = await pane($, 'terminal', { ...PANE_PROPS, bodyColumns: 120 })
  expect(await wide.find({ type: 'Text', text: '▸ 바뀐 코드' })).toBeDefined()
  const halves = walk(await wide.drawn()).filter(one => one.type === 'Box' && one.props?.width === '50%')
  expect(halves).toHaveLength(2)
  expect(JSON.stringify(halves[0])).toContain('"− 전 · ","1~2행"')
  expect(JSON.stringify(halves[1])).toContain('"+ 후 · ","1~2행"')
  await wide.unmount()
})

test('the concepts view with none yet says so, and what fills it', async ($, on) => {
  const w = world(on)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  await ui.press({ key: 'view-concepts' })
  expect(await ui.find({ type: 'Text', text: '아직 모인 개념이 없습니다' })).toMatchObject({ props: { bold: true } })
  // A note is written (with no 배울 개념): the next one that has some fills it.
  expect(await ui.find({ type: 'Text', text: '배울 개념이 있는 노트가 쓰이면 여기에 모입니다.' })).toMatchObject({ props: { dimColor: true } })
  // Said once: the row above names the view, not a count of none.
  expect(await ui.find({ type: 'Text', text: /배운 개념 0개/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /^배운 개념/ })).toBeDefined()
  await ui.unmount()
})

test('the concepts view\'s rows: name bold, then N번 만남 and the next review on one dim line, what it is under it', async ($, on) => {
  const concepts = {
    'c:map': { name: 'map', count: 4, firstAt: NOW - 3 * DAY, lastAt: NOW - 3 * DAY, blurb: '배열의 각 항목을 바꾼 새 배열', files: [] },
    'c:클로저': { name: '클로저', count: 1, firstAt: NOW - 9 * DAY, lastAt: NOW - 9 * DAY, blurb: '', files: [], step: 2, reviewedAt: NOW - DAY },
    'c:filter': { name: 'filter', count: 2, firstAt: NOW - 9 * DAY, lastAt: NOW - 9 * DAY, blurb: '', files: [], knownAt: NOW - DAY },
  }
  const w = world(on, 'ok', null, true, new Map<string, unknown>([['concepts', concepts]]))
  await start($)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  await ui.press({ key: 'view-concepts' })
  expect(await ui.find({ type: 'Text', text: '모든 개념 · 많이 만난 순' })).toBeDefined()
  const row = (await ui.find({ type: 'Text', text: /^map {2}4번 만남 · 아직 퀴즈 전 · 최근 / }))!
  expect(row).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^클로저 {2}1번 만남 · .* 복습 · 최근 .* · 퀴즈 / })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /×\d/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /떠올려 본 적/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: '아는 개념 1개: filter' })).toBeDefined()
  // What it is, indented under its row.
  const meaning = walk(await ui.drawn()).find(one => one.type === 'Box' && JSON.stringify(one).includes('배열의 각 항목을 바꾼 새 배열') && one.props?.marginLeft === 2)
  expect(meaning).toBeDefined()
  await ui.unmount()
})

test('where no field is drawn (the mobile app): how to ask in the conversation, and where the practice is done with a for its example', async ($, on) => {
  await practiceNote($, on)
  const ui = await $.ui.mount({ plugin: 'learn-notes', surface: 'mobile', component: 'Pane', requestId: 'learn-notes', props: PANE_PROPS })
  expect(await ui.find({ type: 'Text', text: '질문은 대화창에서 합니다 · 예: /learn 질문 왜 바꿨어?' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '고쳐 보기는 터미널·데스크톱 패널에서 합니다' })).toBeDefined()
  expect((await ui.find({ type: 'Button', key: 'note-drill-answer' }))?.props).toMatchObject({ hotkey: 'a', label: '예시 답 보기' })
  expect(await ui.find({ type: 'Button', key: 'note-drill' })).toBeUndefined()
  expect(await ui.find({ type: 'Button', key: 'note-drill-hint' })).toBeUndefined()
  expect((await ui.find({ type: 'Button', key: 'share' }))?.props.label).toBe('노트 복사')
  expect((await ui.find({ type: 'Button', key: 'write' }))?.props.label).toBe('Claude에게 다시 쓰기')
  await ui.unmount()
})

test('a 56-column note view: the rows it writes itself fit, the practice line and the c and w row included', async ($, on) => {
  await practiceNote($, on)
  const ui = await pane($)
  for (const text of ['아래 직접 해 보기를 누르면 여기서 바로 고쳐 봅니다', '질문은 대화창에서 합니다 · 예: /learn 질문 왜 바꿨어?', 'w를 한 번 더 누르면 Claude가 노트를 새로 씁니다', '− 바뀌기 전 줄 · + 바뀐 뒤 줄 · 굵은 낱말이 바뀐 곳', '  막히면 h: 힌트 보기 (첫 기회를 씁니다)']) {
    expect(cells(text)).toBeLessThanOrEqual(56)
  }
  expect(cells('c: 노트 복사  w: Claude에게 다시 쓰기')).toBeLessThanOrEqual(56)
  await ui.unmount()
})

test('the two presses of w are one note\'s: armed on one note, a w on another only arms that one; its own second w writes it', async ($, on) => {
  const w = world(on)
  await turn($, () => $.tool.call(EDIT_A), 't1', '요청 t1')
  await finish(w)
  await turn($, () => $.tool.call({ ...EDIT_A, tool_use_id: 'u2' }), 't2', '요청 t2')
  await finish(w)
  const ui = await pane($)
  const written = w.models.length
  // Armed on note 2, then note 1: its first w throws nothing away.
  await ui.press({ key: 'write' })
  await w.clock.settle()
  await ui.press({ key: 'prev' })
  expect(await ui.find({ type: 'Text', text: 'w를 한 번 더 누르면 Claude가 노트를 새로 씁니다' })).toBeUndefined()
  await ui.press({ key: 'write' })
  await w.clock.settle()
  expect(w.models).toHaveLength(written)
  expect((await ui.find({ key: 'key-line' }))?.text).toBe('w를 한 번 더 누르면 Claude가 노트를 새로 씁니다')
  // Its own second press writes note 1 again.
  await ui.press({ key: 'write' })
  await w.clock.settle()
  expect(w.models).toHaveLength(written + 1)
  await ui.unmount()
})

test('a narrow, short dock keeps its frame as the ring goes between the question field and its buttons, and as w is armed', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  // Beneath the plugin, every ring move lands.
  on('ui.focus', () => ({}))
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const person = (element: string) => $.ui.focus({ component: 'Pane', requestId: 'learn-notes', element, origin: { kind: 'person' } })
  const framed = (tree: unknown) => JSON.stringify(tree).includes('"overflowY":"scroll"')
  for (const [bodyColumns, bodyRows] of [
    [40, 16],
    [30, 18],
  ] as const) {
    const ui = await pane($, 'terminal', { ...PANE_PROPS, bodyColumns, scroll: { offset: 0, bodyRows } })
    const field = (await ui.find({ type: 'Input' }))!.key!
    await person('easier')
    const onButton = framed(await ui.drawn())
    expect(await keyLineOf(ui)).toMatch(/^질문 칸으로 · Esc/)
    await person(field)
    expect(await keyLineOf(ui)).toBe('Tab: 버튼으로 · Esc: 대화로')
    expect(framed(await ui.drawn())).toBe(onButton)
    await person('ask-type')
    expect(framed(await ui.drawn())).toBe(onButton)
    await ui.press({ key: 'write' })
    expect((await ui.find({ key: 'key-line' }))?.text).toBe('w를 한 번 더 누르면 Claude가 노트를 새로 씁니다')
    expect(framed(await ui.drawn())).toBe(onButton)
    await w.clock.advance(7_000)
    await w.clock.settle()
    await ui.unmount()
  }
})

// 1.14.0 cross-review 1: off the terminal of 2.1.337 on, the engine draws a Progress as `<label> Running…` with no
// colour; there the answer's moving mark is the pane's own cyan `<label>…`, as 1.13.0 drew it.
for (const [surface, engine, drawn] of [
  ['desktop', NEW, 'Text'],
  ['terminal', '2.1.330', 'Text'],
  ['terminal', NEW, 'Progress'],
] as const) {
  test(`while an answer is written on ${surface} ${engine}: the moving mark is the ${drawn === 'Text' ? "pane's own cyan Text" : "engine's Progress"}`, async ($, on) => {
    const w = world(on)
    w.engine = engine
    await turn($, () => $.tool.call(EDIT_A))
    await finish(w)
    w.model = 'hold'
    const ui = await pane($, surface)
    await ui.press({ key: 'easier' })
    await w.clock.settle()
    expect(await busyMark(ui, '답을 쓰는 중입니다')).toMatchObject({ drawn, color: 'cyan' })
    expect(await ui.find({ type: 'Text', text: /Running…/ })).toBeUndefined()
    w.release()
    await w.clock.settle()
    await ui.unmount()
  })
}

// 1.14.0 cross-review 1: the concepts view's context row at 56 columns with two-digit counts keeps the week's quiz.
test('a 56-column concepts view: its context row fits with two-digit counts, the week\'s quiz score in it', async ($, on) => {
  const at = (n: number) => NOW - n * DAY
  const concepts = Object.fromEntries(
    Array.from({ length: 30 }, (_, i) => [`c:개념${i}`, { name: `개념${i}`, count: 1, firstAt: at(i < 10 ? 1 : 20), lastAt: at(i < 10 ? 1 : 20), blurb: '', files: [] }]),
  )
  const two = (x: number) => String(x).padStart(2, '0')
  const day = (n: number) => {
    const d = new Date(at(n))
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
  }
  const activity = Object.fromEntries(Array.from({ length: 12 }, (_, n) => [day(n), n === 0 ? { notes: 1, right: 10, wrong: 2 } : { notes: 1, right: 0, wrong: 0 }]))
  const w = world(on, 'ok', null, true, new Map<string, unknown>([['concepts', concepts], ['activity', activity]]))
  w.engine = NEW
  await start($)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($, 'terminal', { ...PANE_PROPS, bodyColumns: 56 })
  await ui.press({ key: 'view-concepts' })
  const row = (await ui.find({ key: 'context' }))!.text
  expect(row).toMatch(/^배운 개념 \d\d개 · .*퀴즈 10\/12/)
  expect(row).toMatch(/12일째 연속/)
  expect(cells(row)).toBeLessThanOrEqual(56)
  await ui.unmount()
})
