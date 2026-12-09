// 1.14.0 (패널 개편 k): the pane's common frame. The tab row and one context row on top, a body that alone scrolls
// where the engine and the room allow it, and the fixed footer (the view's field, its row of keys, one key line); the
// states of a note not written yet, the welcome, the live line and the widget's glance. Display only: nothing here
// asks a model or stores anything new.

import { expect, test } from 'claude-code/testing'
import { EDIT_A, NOW, PANE_PROPS, cells, contextOf, finish, keyLineOf, learn, pane, start, turn, world } from './flowkit'

const DAY = 86_400_000
/** A concept due today, so today's review has one question. */
const DUE = { 'c:클로저': { name: '클로저', count: 1, firstAt: NOW - 3 * DAY, lastAt: NOW - 3 * DAY, blurb: '', files: [] } }
/** A Claude Code that takes every prop the frame draws with. */
const NEW = '2.1.340'

type Drawn = { type?: string; props?: Record<string, unknown>; children?: unknown[] }
/** Every element of a drawing in document order, with the path of its parents' types. */
function walk(node: unknown, out: Drawn[] = []): Drawn[] {
  if (!node || typeof node !== 'object') return out
  const one = node as Drawn
  out.push(one)
  for (const child of one.children ?? []) walk(child, out)
  return out
}
/** The one scrolling Box of a drawing, if any. */
const scrollBox = (tree: unknown) => walk(tree).filter(one => one.type === 'Box' && one.props?.overflowY === 'scroll')
/** The keys under a node, in order. */
const keysUnder = (node: unknown) => walk(node).flatMap(one => (typeof one.props?.key === 'string' ? [one.props.key] : []))

test('the frame (1.14.0): tabs and the note\'s row fixed on top, the body alone scrolls, the field, its keys and the key line fixed below', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  await turn($, () => $.tool.call(EDIT_A), 't1', '첫 요청')
  await finish(w)
  await turn($, () => $.tool.call({ ...EDIT_A, tool_use_id: 'u2' }), 't2', '둘째 요청')
  await finish(w)
  const ui = await pane($)
  const tree = (await ui.drawn()) as Drawn
  const boxes = scrollBox(tree)
  expect(boxes).toHaveLength(1)
  const top = (tree.children ?? []) as Drawn[]
  const at = top.indexOf(boxes[0]!)
  // Above it: the tab row, the context row and a dim rule cut at the pane's edge; below it a rule, the field first, its keys, the key line.
  expect(top.slice(0, at).map(one => (one.props?.key as string | undefined) ?? one.type)).toEqual(['tabs', 'context', 'Text'])
  expect(top[at - 1]!.props).toMatchObject({ dimColor: true, wrap: 'truncate-end' })
  expect(top.slice(at + 1).map(one => (one.props?.key as string | undefined) ?? one.type)).toEqual(['Text', expect.stringMatching(/^ask-/), 'note-actions', 'key-line'])
  // The note scrolls; the field never does.
  expect(walk(boxes[0]).some(one => one.type === 'Markdown')).toBe(true)
  expect(keysUnder(boxes[0]).some(key => key.startsWith('ask-t'))).toBe(false)
  // One line each on a phone too, where the engine takes it.
  expect(walk(top[1]).some(one => one.props?.maxLines === 1)).toBe(true)
  expect(await contextOf(ui)).toBe('◀ 2/2 ▶ · 01:00 · 둘째 요청')
  await ui.unmount()
})

test('the frame needs eight rows of the body: a short dock with a long draft, an inline pane, the desktop app draw the whole tree scrolling, in the same order', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  // Room enough: framed.
  const roomy = await pane($, 'terminal', { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 18 } })
  expect(scrollBox(await roomy.drawn())).toHaveLength(1)
  // A long question kept in the field (its answer did not come back) takes a third of the rows: fewer than eight
  // left beside it and the error over it, so the same pane draws no frame.
  const field = String((await roomy.find({ type: 'Input' }))!.props.key)
  w.model = 'error'
  await roomy.input({ key: field, text: '아주 긴 질문을 적어 둡니다 '.repeat(20) })
  await w.clock.settle()
  expect(scrollBox(await roomy.drawn())).toHaveLength(0)
  await roomy.unmount()
  for (const props of [
    { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 18 } },
    { ...PANE_PROPS, placement: 'inline' as const },
  ]) {
    const ui = await pane($, 'terminal', props)
    const tree = await ui.drawn()
    expect(scrollBox(tree)).toHaveLength(0)
    // The same tree in the same order: the note, then the field and its keys, the key line last.
    const keys = keysUnder(tree)
    expect(keys.indexOf('tabs')).toBeLessThan(keys.indexOf('context'))
    expect(keys.findIndex(key => key.startsWith('ask-'))).toBeLessThan(keys.indexOf('note-actions'))
    expect(((tree as Drawn).children as Drawn[]).at(-1)!.props?.key).toBe('key-line')
    await ui.unmount()
  }
  // The desktop app: no frame, no rule, no key line.
  const desktop = await pane($, 'desktop')
  const tree = await desktop.drawn()
  expect(scrollBox(tree)).toHaveLength(0)
  expect(await desktop.find({ type: 'Text', text: /^─+$/ })).toBeUndefined()
  expect(await keyLineOf(desktop)).toBeUndefined()
  await desktop.unmount()
})

// A prop a build does not know refuses the whole tree there (checked with `claude plugin test` on 2.1.289 to 2.1.339):
// the version is read once a load, so each build is a test of its own.
const BUILDS: [string, { scroll: boolean; maxLines: boolean; glyph: boolean }][] = [
  ['2.1.294', { scroll: false, maxLines: false, glyph: false }],
  ['2.1.295', { scroll: false, maxLines: false, glyph: true }],
  ['2.1.325', { scroll: false, maxLines: false, glyph: true }],
  ['2.1.326', { scroll: false, maxLines: true, glyph: true }],
  ['2.1.336', { scroll: false, maxLines: true, glyph: true }],
  ['2.1.337-dev', { scroll: true, maxLines: true, glyph: true }],
]
for (const [engine, caps] of BUILDS) {
  test(`on Claude Code ${engine} the pane draws only with what it takes: frame ${caps.scroll}, maxLines ${caps.maxLines}, p and n's own face ${caps.glyph}`, async ($, on) => {
    const w = world(on)
    w.engine = engine
    await turn($, () => $.tool.call(EDIT_A), 't1', '첫 요청')
    await finish(w)
    await turn($, () => $.tool.call({ ...EDIT_A, tool_use_id: 'u2' }), 't2', '둘째 요청')
    await finish(w)
    const ui = await pane($)
    const tree = await ui.drawn()
    expect(scrollBox(tree).length > 0).toBe(caps.scroll)
    expect(walk(tree).some(one => one.props?.maxLines !== undefined)).toBe(caps.maxLines)
    const prev = (await ui.find({ type: 'Button', key: 'prev' }))!
    const next = (await ui.find({ type: 'Button', key: 'next' }))!
    expect([prev.props.label, next.props.label]).toEqual(caps.glyph ? ['이전 노트', '다음 노트'] : ['◀ 이전', '다음 ▶'])
    expect(prev.children.length > 0).toBe(caps.glyph)
    expect(await contextOf(ui)).toMatch(/2\/2 .*· 01:00 · 둘째 요청$/)
    await ui.unmount()
  })
}

test('the tab row: the tab on show `▸ 이름` and no Button, the review chip whole by its mark, pushed right in a wide pane; one q a screen', async ($, on) => {
  const w = world(on, 'ok', null, true, new Map<string, unknown>([['concepts', DUE]]))
  w.engine = NEW
  await start($)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($, 'terminal', { ...PANE_PROPS, bodyColumns: 56 })
  const tabs = (await ui.find({ type: 'Box', key: 'tabs' }))!
  // As the terminal draws it (a plain Button `hotkey: label`, two cells between), ▸ and ● counted two cells as some
  // fonts draw them: the row fits a 56-column pane.
  const row = walk((await ui.drawn()) as Drawn).find(one => one.props?.key === 'tabs')!
  const parts = walk(row).flatMap(one =>
    one.type === 'Button' ? [`${one.props!.hotkey}: ${one.props!.label}`] : one.type === 'Text' ? [(one.children ?? []).join('')] : [],
  )
  expect(parts).toEqual(['▸ 노트', '2: 바뀐 코드', '3: 개념', '4: 퀴즈', '●', 'q: 복습 1'])
  expect(cells(parts.join('  ').replace(/[▸●]/g, '●●'))).toBeLessThanOrEqual(56)
  expect(tabs.props.justifyContent).toBe('flex-start')
  expect((await ui.find({ type: 'Button', key: 'review' }))?.props).toMatchObject({ hotkey: 'q', label: '복습 1' })
  await ui.unmount()
  const wide = await pane($, 'terminal', { ...PANE_PROPS, bodyColumns: 120 })
  expect((await wide.find({ type: 'Box', key: 'tabs' }))?.props.justifyContent).toBe('space-between')
  // One q on each screen: the chip in the note's views and the concepts view, the footer's in the quiz view.
  for (const view of ['view-split', 'view-concepts', 'view-quiz'] as const) {
    await wide.press({ key: view })
    expect(await wide.findAll({ type: 'Button', key: 'review' })).toHaveLength(1)
  }
  expect((await wide.find({ type: 'Button', key: 'review' }))?.props).toMatchObject({ label: '복습 1개 시작', variant: 'primary' })
  expect(await wide.find({ type: 'Box', key: 'review-chip' })).toBeUndefined()
  expect(await contextOf(wide)).toBe('복습 퀴즈 · 오늘 복습할 개념 1개')
  await wide.unmount()
})

test('no Button takes the ring by itself, and a screen has one main button at most', async ($, on) => {
  const w = world(on, 'ok', null, true, new Map<string, unknown>([['concepts', DUE]]))
  w.engine = NEW
  await start($)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await pane($, surface)
    const buttons = await ui.findAll({ type: 'Button' })
    expect(buttons.filter(one => one.props.autoFocus === true)).toEqual([])
    expect(buttons.filter(one => one.props.variant === 'primary').map(one => one.key)).toEqual(['review'])
    await ui.unmount()
  }
})

test('the first screen: a bold title, one promise, an example to say as it is; nothing to press, no key line', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  await start($)
  const ui = await pane($)
  expect(await ui.findAll({ type: 'Button' })).toEqual([])
  expect(await keyLineOf(ui)).toBeUndefined()
  expect(await contextOf(ui)).toBeUndefined()
  expect((await ui.find({ type: 'Text', text: /^아직 학습 노트가 없습니다$/ }))?.props.bold).toBe(true)
  expect(await ui.find({ type: 'Text', text: /^Claude에게 파일을 만들거나 고쳐 달라고 해 보세요\.$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^작업이 끝나면 무엇이 왜 바뀌었는지 여기에 정리합니다\.$/ })).toBeDefined()
  expect((await ui.find({ type: 'Text', text: /^이렇게 말해 보세요$/ }))?.props.dimColor).toBe(true)
  expect((await ui.find({ type: 'Text', text: /^\s+hello\.js에 이름을 받아 인사하는 함수를 만들어 줘$/ }))?.props.color).toBe('cyan')
  // Every line of it fits a 56-column pane.
  for (const one of await ui.findAll({ type: 'Text' })) expect(cells(one.text)).toBeLessThanOrEqual(56)
  await ui.unmount()
})

test('a turn at work in a frame: one status line between the tabs and the note\'s row, the files at the top of the body', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  await $.turn.start({ text: '또 고쳐줘', turnId: 't2' })
  await $.tool.call(EDIT_A)
  const ui = await pane($)
  const tree = (await ui.drawn()) as Drawn
  const top = (tree.children ?? []) as Drawn[]
  expect(top.slice(0, 3).map(one => one.props?.key)).toEqual(['tabs', 'live', 'context'])
  expect(await ui.find({ type: 'Box', key: 'live', text: '● 작업 중 · 파일 1개 · 끝나면 노트를 씁니다' })).toBeDefined()
  const [body] = scrollBox(tree)
  expect(keysUnder(body)[0]).toBe('live-files')
  expect(walk(body).some(one => one.type === 'Text' && (one.children ?? []).includes('작업 중인 파일'))).toBe(true)
  await ui.unmount()
})

test('the desktop app\'s minimized pane (widget): one line at a glance', async ($, on) => {
  const w = world(on, 'ok', null, true, new Map<string, unknown>([['concepts', DUE]]))
  w.engine = NEW
  await start($)
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($, 'desktop', { ...PANE_PROPS, placement: 'widget' as never })
  const texts = await ui.findAll({ type: 'Text' })
  expect(texts.map(one => one.text)).toEqual(['학습 노트 · 노트 1개 · 복습 1개'])
  expect(await ui.findAll({ type: 'Button' })).toEqual([])
  await ui.unmount()
})

test('the mobile app: no key line, no i; the context row and the footer\'s keys as elsewhere', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await $.ui.mount({ plugin: 'learn-notes', surface: 'mobile', component: 'Pane', requestId: 'learn-notes', props: PANE_PROPS })
  expect(await keyLineOf(ui)).toBeUndefined()
  expect(await ui.find({ type: 'Button', key: 'ask-type' })).toBeUndefined()
  expect(await contextOf(ui)).toBe('01:00 · b를 상수로 바꾸고 새 파일도 만들어줘')
  expect(await ui.find({ type: 'Button', key: 'trace' })).toBeDefined()
  await ui.unmount()
})
