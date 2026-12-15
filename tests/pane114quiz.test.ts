// 1.14.0 (패널 개편 k, part 3): the quiz view. One start button (q while today's review has questions, else s), the
// answer field pinned in the footer with its row of keys right under it, the grading and its failure next to the field,
// the try again's own words, the graded card (compact in a short framed pane, its details one press away), a grade
// turned that never contradicts its mark, mid-quiz s never between a question and its field, the done screen's score
// first and no ring move after the last grade. Display only: nothing here asks a model differently or stores anything new.

import { expect, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import { EDIT_A, FIELD_CELLS, NOW, PANE_PROPS, HINTED_QUESTIONS, THREE_CONCEPTS, THREE_QUESTIONS, busyMark, cells, contextOf, expectBusy, focusesOf, learn, keyLineOf, mineKey, pane, pressStart, scrollsOf, start, turn, finish, world } from './flowkit'

const DAY = 86_400_000
/** A Claude Code that takes every prop the frame draws with. */
const NEW = '2.1.340'
/** Three concepts due today: today's review has three questions. */
const DUE3 = Object.fromEntries(
  ['클로저', '구조 분해', 'map'].map((name, i) => [`c:${name}`, { name, count: 1, firstAt: NOW - (3 + i) * DAY, lastAt: NOW - (3 + i) * DAY, blurb: '', files: [] }]),
)
const RIGHT = '판정: 맞음\n피드백: 핵심을 짚었어요.'
const WRONG = '판정: 틀림\n피드백: 조건문이 빠졌습니다.'
const NUDGED = '판정: 거의\n피드백: 인사말은 맞지만 쉼표가 빠졌습니다.\n되묻기: greeting과 name 사이에 무엇이 더해질까요?'

type Drawn = { type?: string; props?: Record<string, unknown>; children?: unknown[] }
/** Every element of a drawing in document order. */
function walk(node: unknown, out: Drawn[] = []): Drawn[] {
  if (!node || typeof node !== 'object') return out
  const one = node as Drawn
  out.push(one)
  for (const child of one.children ?? []) walk(child, out)
  return out
}
/** The keys under a node, in order. */
const keysUnder = (node: unknown) => walk(node).flatMap(one => (typeof one.props?.key === 'string' ? [one.props.key] : []))
/** The one scrolling Box of a drawing, if any. */
const scrollBox = (tree: unknown) => walk(tree).find(one => one.type === 'Box' && one.props?.overflowY === 'scroll')

/** A quiz of three made in the pane's quiz view; the world, the store and the pane. */
async function quizUp($: Engine, on: Parameters<typeof world>[0], concepts: Record<string, unknown> = THREE_CONCEPTS, props = PANE_PROPS, engine?: string) {
  const store = new Map<string, unknown>([['concepts', concepts]])
  const w = world(on, 'ok', null, true, store)
  if (engine) w.engine = engine
  await start($)
  const ui = await pane($, 'terminal', props)
  await ui.press({ key: 'view-quiz' })
  w.answer = THREE_QUESTIONS
  await pressStart(ui)
  await w.clock.settle()
  return { w, store, ui }
}

for (const [concepts, key, label, line] of [
  [DUE3, 'review', '복습 3개 시작', '복습할 개념으로 내 코드에서 3문제를 냅니다.'],
  [THREE_CONCEPTS, 'quiz-new', '퀴즈 시작', '배운 개념으로 내 코드에서 3문제를 냅니다.'],
] as const) {
  test(`the quiz start: one sentence of what it asks, one dim tip, one primary button (${key}: q while today's review has questions, else s)`, async ($, on) => {
    const store = new Map<string, unknown>([['concepts', concepts]])
    const w = world(on, 'ok', null, true, store)
    w.engine = NEW
    await start($)
    const ui = await pane($)
    await ui.press({ key: 'view-quiz' })
    expect(await ui.find({ type: 'Text', text: line })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: '먼저 떠올려 적어 보면 더 오래 기억합니다.' })).toMatchObject({ props: { dimColor: true } })
    // No key letter in the prose: the button says it.
    expect(await ui.find({ type: 'Text', text: /s를 누르면|q로|모르면/ })).toBeUndefined()
    const buttons = (await ui.findAll({ type: 'Button' })).filter(one => one.key === 'review' || one.key === 'quiz-new')
    expect(buttons.map(one => one.key)).toEqual([key])
    expect(buttons[0]!.props).toMatchObject({ label, variant: 'primary', plain: true })
    // Both spend a model call: neither takes the ring by itself.
    expect(buttons[0]!.props.autoFocus).toBeUndefined()
    expect(focusesOf(w)).toEqual([])
    await ui.unmount()
  })
}

test('nothing to quiz yet: what is missing in bold, what brings it dim, and nothing to press', async ($, on) => {
  const w = world(on)
  w.engine = NEW
  await start($)
  // A note with no concept, so the quiz tab is there with nothing to ask.
  w.answer = '### 한 줄 요약\n정리'
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const ui = await pane($)
  await ui.press({ key: 'view-quiz' })
  expect(await ui.find({ type: 'Text', text: '아직 퀴즈로 낼 개념이 없습니다' })).toMatchObject({ props: { bold: true } })
  expect(await ui.find({ type: 'Text', text: '배울 개념이 있는 노트가 쓰이면 퀴즈가 됩니다.' })).toMatchObject({ props: { dimColor: true } })
  for (const key of ['quiz-new', 'review']) expect(await ui.find({ type: 'Button', key })).toBeUndefined()
  await ui.unmount()
})

test('while the quiz is made: a moving mark in the body, no button; a make that failed says so in red right over the button', async ($, on) => {
  const store = new Map<string, unknown>([['concepts', THREE_CONCEPTS]])
  const w = world(on, 'hold', null, true, store)
  w.engine = NEW
  await start($)
  const ui = await pane($)
  await ui.press({ key: 'view-quiz' })
  w.answer = '문제를 못 만들겠어요'
  await pressStart(ui)
  await w.clock.settle()
  await expectBusy(ui, '문제를 만드는 중입니다')
  for (const key of ['quiz-new', 'review']) expect(await ui.find({ type: 'Button', key })).toBeUndefined()
  w.release()
  await w.clock.settle()
  const error = (await ui.find({ type: 'Text', text: /모델의 답을 문제로 읽지 못했습니다/ }))!
  expect(error.props.color).toBe('red')
  // In the frame's footer, right over the one button that tries again.
  const tree = await ui.drawn()
  const keys = keysUnder(tree)
  expect(keys.indexOf('quiz-error')).toBe(keys.indexOf('footer-quiz-new') - 1)
  expect(keysUnder(scrollBox(tree))).not.toContain('quiz-error')
  await ui.unmount()
})

test('a question waiting: titled with what to do, the field pinned in the footer and named for its question, h right under it; s at the body\'s end', async ($, on) => {
  const store = new Map<string, unknown>([['concepts', THREE_CONCEPTS]])
  const w = world(on, 'ok', null, true, store)
  w.engine = NEW
  await start($)
  const ui = await pane($)
  await ui.press({ key: 'view-quiz' })
  w.answer = ['T1: 예측', 'Q1: 문제 하나', 'H1: 바깥을 떠올려 보세요', 'A1: 답 하나', 'T2: 왜', 'Q2: 문제 둘', 'A2: 답 둘', 'T3: 바꿔 보기', 'Q3: 문제 셋', 'A3: 답 셋'].join('\n')
  await pressStart(ui)
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: '문제 1/3 · 결과 맞히기' })).toMatchObject({ props: { bold: true } })
  expect(await contextOf(ui)).toBe('복습 퀴즈 · 0/3 채점  ○ ○ ○')
  const field = (await ui.find({ type: 'Input', key: mineKey(store, 0) }))!
  expect(field.props).toMatchObject({ label: '내 답 1', placeholder: '답 또는 모르겠어요', submitLabel: '채점받기', autoFocus: true })
  // As the terminal draws a field: one row, two-digit numbers too.
  for (const label of ['내 답 1', '내 답 10']) expect(cells(`${label}: 답 또는 모르겠어요 ⏎ 채점받기`)).toBeLessThanOrEqual(FIELD_CELLS)
  expect((await ui.find({ type: 'Button', key: 'quiz-hint' }))?.props).toMatchObject({ hotkey: 'h', label: '힌트 보기' })
  const tree = await ui.drawn()
  const body = scrollBox(tree)!
  const keys = keysUnder(tree)
  // The field is the footer's, not the body's; h right under it; then the key line. Mid-quiz s ends the body.
  expect(keysUnder(body)).not.toContain(mineKey(store, 0))
  expect(keys.indexOf('quiz-actions')).toBe(keys.indexOf(mineKey(store, 0)) + 1)
  expect(keys.indexOf('quiz-hint')).toBeGreaterThan(keys.indexOf(mineKey(store, 0)))
  expect(keys.at(-1)).toBe('key-line')
  expect(keysUnder(body).at(-2)).toBe('quiz-new-row')
  expect((await ui.find({ type: 'Button', key: 'quiz-new' }))?.props).toMatchObject({ label: '새 문제로 바꾸기', dimColor: true })
  // The hint, once seen, in the body under the question; h goes.
  await ui.press({ key: 'quiz-hint' })
  expect(await ui.find({ type: 'Markdown', text: '바깥을 떠올려 보세요' })).toBeDefined()
  expect(await ui.find({ type: 'Button', key: 'quiz-hint' })).toBeUndefined()
  // The ring on a Button: i takes it to the answer field, named so.
  expect(await keyLineOf(ui)).toMatch(/^(Tab: 버튼으로 · Esc: 대화로|i: 답 칸으로 · Esc: 대화로 · 글자 키는 영문으로)$/)
  // A first s: in the frame its notice is at the body's end, brought into view under the button.
  await ui.press({ key: 'quiz-new' })
  await w.clock.settle()
  await w.clock.advance(1_000)
  expect(walk(scrollBox(await ui.drawn())).some(one => one.type === 'Text' && one.props?.color === 'yellow')).toBe(true)
  expect(scrollsOf(w)).toContainEqual({ key: 'quiz-new-row', block: 'nearest', site: 'learn-notes' })
  expect(w.models).toHaveLength(1)
  await ui.unmount()
})

test('not framed (inline, desktop): the same order, and mid-quiz s after the field, so the field never comes after it', async ($, on) => {
  const { w, store, ui } = await quizUp($, on, THREE_CONCEPTS, { ...PANE_PROPS, placement: 'inline' as const }, NEW)
  // A first s: the notice right under it, still after the field (the second would make a new quiz).
  await ui.press({ key: 'quiz-new' })
  await w.clock.settle()
  for (const one of [ui, await pane($, 'desktop')]) {
    const tree = await one.drawn()
    expect(scrollBox(tree)).toBeUndefined()
    const keys = keysUnder(tree)
    expect(keys.indexOf('quiz-new-row')).toBeGreaterThan(keys.indexOf(mineKey(store, 0)))
    const notice = (await one.find({ type: 'Text', text: '풀던 문제 3개가 남았습니다 · s를 한 번 더 누르면 지금 문제를 두고 새 문제를 받습니다' }))!
    expect(notice.props.color).toBe('yellow')
    const row = walk(await one.drawn()).find(node => node.props?.key === 'quiz-new-row')!
    expect(walk(row).some(node => node.type === 'Text' && node.props?.color === 'yellow')).toBe(true)
    await one.unmount()
  }
  expect(w.models).toHaveLength(1)
})

test('grading: the body keeps the answer sent, a moving mark in the footer; failed, the error right over the kept answer and how to send it again', async ($, on) => {
  const { w, store, ui } = await quizUp($, on, THREE_CONCEPTS, PANE_PROPS, NEW)
  w.model = 'hold'
  w.answer = RIGHT
  void ui.input({ key: mineKey(store, 0), text: '바깥 변수를 기억해서' })
  await w.clock.advance(1)
  await expectBusy(ui, '채점하는 중입니다')
  expect(await ui.find({ type: 'Text', text: '내 답: 바깥 변수를 기억해서' })).toMatchObject({ props: { dimColor: true } })
  expect(await ui.find({ type: 'Input', key: mineKey(store, 0) })).toBeUndefined()
  expect(await ui.find({ type: 'Button', key: 'quiz-new' })).toBeUndefined()
  expect(keysUnder(scrollBox(await ui.drawn()))).not.toContain('quiz-checking')
  w.release()
  await w.clock.settle()
  // A grade that did not come back.
  w.model = 'error'
  await ui.input({ key: mineKey(store, 1), text: '순서대로' })
  await w.clock.settle()
  const error = (await ui.find({ type: 'Text', text: /^채점하지 못했습니다: / }))!
  expect(error.text).toMatch(/ · Enter로 다시$/)
  expect(error.props.color).toBe('red')
  const keys = keysUnder(await ui.drawn())
  expect(keys.indexOf('quiz-error')).toBe(keys.indexOf(mineKey(store, 1)) - 1)
  expect((await ui.find({ type: 'Input', key: mineKey(store, 1) }))?.props.value).toBe('순서대로')
  expect((await ui.find({ type: 'Button', key: 'quiz-answer' }))?.props).toMatchObject({ hotkey: 'a', label: '정답 보고 스스로 채점' })
  await ui.unmount()
})

test('a first try short of right: its head, the first answer, Claude\'s question; the try again\'s field, then a and f naming what they do', async ($, on) => {
  const { w, store, ui } = await quizUp($, on)
  w.answer = NUDGED
  await ui.input({ key: mineKey(store, 0), text: '안녕 민수' })
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: '△ 방향은 맞습니다 · 한 번 더 떠올려 보세요' })).toMatchObject({ props: { color: 'yellow' } })
  expect(await ui.find({ type: 'Text', text: '내 첫 답: 안녕 민수' })).toBeDefined()
  expect(await ui.find({ type: 'Markdown', text: '**Claude의 질문:** greeting과 name 사이에 무엇이 더해질까요?' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /되묻기/ })).toBeUndefined()
  const again = (await ui.find({ type: 'Input', key: `${mineKey(store, 0)}-again` }))!
  expect(again.props).toMatchObject({ label: '한 번 더', placeholder: '고쳐 적기', submitLabel: '다시 채점', value: '' })
  // a grades the first try as Claude graded it: partly right here, and its label says so.
  expect((await ui.find({ type: 'Button', key: 'quiz-answer' }))?.props.label).toBe('정답 보기 (거의 맞음으로 매김)')
  expect((await ui.find({ type: 'Button', key: 'quiz-flip' }))?.props.label).toBe('맞음으로 바꾸기')
  const keys = keysUnder(await ui.drawn())
  expect(keys.indexOf('quiz-actions')).toBe(keys.indexOf(`${mineKey(store, 0)}-again`) + 1)
  await ui.press({ key: 'quiz-answer' })
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: /^△ 1\. .* · 거의 맞음/ })).toBeDefined()
  // A first try graded wrong and asked back: a says 틀림.
  w.answer = '판정: 틀림\n피드백: 인사말이 빠졌습니다.\n되묻기: 함수가 돌려주는 값은 무엇일까요?'
  await ui.input({ key: mineKey(store, 1), text: '민수' })
  await w.clock.settle()
  expect((await ui.find({ type: 'Button', key: 'quiz-answer' }))?.props.label).toBe('정답 보기 (틀림으로 매김)')
  await ui.unmount()
})

test('the graded card in a short framed pane: compact (its row, the answer, one row of keys), the next question in view; 자세히 보기 opens the rest', async ($, on) => {
  const { w, store, ui } = await quizUp($, on, THREE_CONCEPTS, { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 24 } }, NEW)
  expect(scrollBox(await ui.drawn())).toBeDefined()
  w.answer = WRONG
  await ui.input({ key: mineKey(store, 0), text: '전역 변수' })
  await w.clock.settle()
  await w.clock.advance(1_000)
  expect(await ui.find({ type: 'Text', text: /^✗ 1\. .+ · 틀림$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '정답:' })).toMatchObject({ props: { color: 'green' } })
  expect(await ui.find({ type: 'Markdown', text: '답 하나' })).toBeDefined()
  // Compact: no answer of the learner's, no feedback until asked for.
  expect(await ui.find({ type: 'Text', text: '내 답: 전역 변수' })).toBeUndefined()
  expect(await ui.find({ type: 'Markdown', text: '조건문이 빠졌습니다.' })).toBeUndefined()
  const more = (await ui.find({ type: 'Button', key: 'quiz-more' }))!
  expect(more.props).toMatchObject({ label: '자세히 보기', dimColor: true })
  expect(more.props.hotkey).toBeUndefined()
  expect((await ui.find({ type: 'Button', key: 'quiz-flip' }))?.props.label).toBe('맞음으로 바꾸기')
  expect(await ui.find({ type: 'Markdown', text: '문제 둘' })).toBeDefined()
  // The card brought to the body's top, so the next question stays in view over the footer's field.
  expect(scrollsOf(w)).toContainEqual({ key: 'quiz-0', block: 'start', site: 'learn-notes' })
  const models = w.models.length
  await ui.press({ key: 'quiz-more' })
  expect(await ui.find({ type: 'Text', text: '내 답: 전역 변수' })).toBeDefined()
  expect(await ui.find({ type: 'Markdown', text: '조건문이 빠졌습니다.' })).toBeDefined()
  expect((await ui.find({ type: 'Button', key: 'quiz-more' }))?.props.label).toBe('접기')
  await ui.press({ key: 'quiz-more' })
  expect(await ui.find({ type: 'Text', text: '내 답: 전역 변수' })).toBeUndefined()
  expect(w.models).toHaveLength(models)
  await ui.unmount()
  // A framed pane with the rows, an unframed one: the full card, no 자세히 보기.
  for (const props of [PANE_PROPS, { ...PANE_PROPS, placement: 'inline' as const, scroll: { offset: 0, bodyRows: 24 } }]) {
    const one = await pane($, 'terminal', props)
    expect(await one.find({ type: 'Text', text: '내 답: 전역 변수' })).toBeDefined()
    expect(await one.find({ type: 'Button', key: 'quiz-more' })).toBeUndefined()
    await one.unmount()
  }
})

test('an unframed pane grades without scrolling the card: only the next field takes the ring', async ($, on) => {
  const { w, store, ui } = await quizUp($, on)
  w.answer = WRONG
  await ui.input({ key: mineKey(store, 0), text: '전역 변수' })
  await w.clock.settle()
  await w.clock.advance(1_000)
  expect(scrollsOf(w)).toEqual([])
  expect(focusesOf(w).at(-1)).toBe(mineKey(store, 1))
  await ui.unmount()
})

test('a grade turned with f: the row says so, Claude\'s first grade stands under it as Claude\'s, and no word contradicts the mark', async ($, on) => {
  const { w, store, ui } = await quizUp($, on)
  w.answer = WRONG
  await ui.input({ key: mineKey(store, 0), text: '전역 변수' })
  await w.clock.settle()
  expect(await ui.find({ type: 'Markdown', text: '조건문이 빠졌습니다.' })).toBeDefined()
  expect(await ui.find({ type: 'Markdown', text: /틀렸습니다|맞혔습니다/ })).toBeUndefined()
  await ui.press({ key: 'quiz-flip' })
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: /^✓ 1\. .+ · 맞힘 \(내가 바꿈\)$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'Claude의 처음 채점: 틀림 · 조건문이 빠졌습니다.' })).toMatchObject({ props: { dimColor: true } })
  expect(await ui.find({ type: 'Markdown', text: '조건문이 빠졌습니다.' })).toBeUndefined()
  expect((await ui.find({ type: 'Button', key: 'quiz-flip' }))?.props.label).toBe('틀림으로 바꾸기')
  // Turned back: Claude's grade again, in Claude's words.
  await ui.press({ key: 'quiz-flip' })
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: /^✗ 1\. .+ · 틀림$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^Claude의 처음 채점/ })).toBeUndefined()
  await ui.unmount()
})

test('the done screen: the score first, one sentence, the last card full even in a short frame, one next step; the ring stays put after the last grade', async ($, on) => {
  const { w, store, ui } = await quizUp($, on, THREE_CONCEPTS, { ...PANE_PROPS, scroll: { offset: 0, bodyRows: 24 } }, NEW)
  for (let i = 0; i < 3; i += 1) {
    w.answer = i === 1 ? WRONG : RIGHT
    // The last answer is the answer itself, but for its spaces.
    await ui.input({ key: mineKey(store, i), text: i === 2 ? ' 답  셋 ' : `답 ${i}` })
    await w.clock.settle()
  }
  const moves = focusesOf(w)
  expect(moves).not.toContain('quiz-new')
  expect(moves.at(-1)).toBe(mineKey(store, 2))
  expect(await contextOf(ui)).toBe('복습 퀴즈 · 다 풀었습니다  ✓ ✗ ✓')
  const score = (await ui.find({ type: 'Text', text: '3문제 중 2개 맞혔습니다' }))!
  expect(score.props.bold).toBe(true)
  expect(await ui.find({ type: 'Text', text: '틀린 개념은 다음 복습에 먼저 나옵니다.' })).toMatchObject({ props: { dimColor: true } })
  const keys = keysUnder(await ui.drawn())
  expect(keys.indexOf('quiz-score')).toBeGreaterThan(-1)
  expect(keys.indexOf('quiz-score')).toBeLessThan(keys.indexOf('quiz-2'))
  // The last card drawn full: no next question competes with it.
  expect(await ui.find({ type: 'Text', text: /^내 답: {1,2}답 {1,2}셋/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '정답과 같습니다' })).toBeDefined()
  expect(await ui.find({ type: 'Markdown', text: '답 셋' })).toBeUndefined()
  expect(await ui.find({ type: 'Button', key: 'quiz-more' })).toBeUndefined()
  // One next step, the footer's primary: the miss is due again, so q.
  const primaries = (await ui.findAll({ type: 'Button' })).filter(one => one.props.variant === 'primary')
  expect(primaries.map(one => [one.key, one.props.label])).toEqual([['review', '남은 복습 1개 풀기']])
  expect(await ui.findAll({ type: 'Button', key: 'review' })).toHaveLength(1)
  expect(await ui.find({ type: 'Button', key: 'quiz-new' })).toBeUndefined()
  expect(scrollsOf(w).at(-1)).toMatchObject({ key: 'quiz-score', block: 'start' })
  await ui.unmount()
})

test('the mobile app: how to be graded by Claude with the placeholder example, the answer to grade by hand named so; the try again in the conversation', async ($, on) => {
  const { w, store, ui: terminal } = await quizUp($, on)
  await terminal.unmount()
  const ui = await $.ui.mount({ plugin: 'learn-notes', surface: 'mobile', component: 'Pane', requestId: 'learn-notes', props: PANE_PROPS })
  for (const line of ['먼저 머릿속으로 답해 보세요.', 'Claude에게 채점받으려면 대화창에 번호와 답을 적습니다', '예: /learn 퀴즈 1 내 답']) {
    const one = (await ui.find({ type: 'Text', text: line }))!
    expect(cells(one.text)).toBeLessThanOrEqual(56)
  }
  expect((await ui.find({ type: 'Button', key: 'quiz-answer' }))?.props.label).toBe('정답 보고 스스로 채점')
  await ui.press({ key: 'quiz-answer' })
  expect(await ui.find({ type: 'Text', text: '내 생각과 같았나요?' })).toBeDefined()
  expect((await ui.find({ type: 'Button', key: 'quiz-right' }))?.props.label).toBe('맞혔어요')
  await ui.press({ key: 'quiz-right' })
  expect(await ui.find({ type: 'Text', text: /^✓ 1\. .+ · 맞힘 · 정답 보고 매김$/ })).toBeDefined()
  await ui.unmount()
  // A first try waiting, read on the phone: where the try again goes.
  const back = await pane($)
  w.answer = NUDGED
  await back.input({ key: mineKey(store, 1), text: '안녕 민수' })
  await w.clock.settle()
  await back.unmount()
  const phone = await $.ui.mount({ plugin: 'learn-notes', surface: 'mobile', component: 'Pane', requestId: 'learn-notes', props: PANE_PROPS })
  expect(await phone.find({ type: 'Text', text: '한 번 더: 대화창에 /learn 퀴즈 2 뒤 새 답' })).toBeDefined()
  await phone.unmount()
})

test('every line the quiz view draws fits a 56-column pane where it is one line', async ($, on) => {
  for (const text of [
    '복습할 개념으로 내 코드에서 3문제를 냅니다.',
    '배운 개념과 팀 용어로 3문제를 냅니다.',
    '먼저 떠올려 적어 보면 더 오래 기억합니다.',
    '아직 퀴즈로 낼 개념이 없습니다',
    '노트가 쓰이면 배울 개념이 모여 퀴즈가 됩니다.',
    '배울 개념이 있는 노트가 쓰이면 퀴즈가 됩니다.',
    'h: 힌트 보기',
    'a: 정답 보기 (틀림으로 매김)  f: 맞음으로 바꾸기',
    'a: 정답 보기 (거의 맞음으로 매김)  f: 맞음으로 바꾸기',
    '자세히 보기  n: 배운 노트 보기  f: 맞음으로 바꾸기',
    '△ 방향은 맞습니다 · 한 번 더 떠올려 보세요',
    '한 번 더: 대화창에 /learn 퀴즈 1 뒤 새 답',
    'Claude에게 채점받으려면 대화창에 번호와 답을 적습니다',
    'q: 남은 복습 1개 풀기',
  ]) {
    expect(cells(text)).toBeLessThanOrEqual(56)
  }
  const { ui } = await quizUp($, on)
  for (const one of await ui.findAll({ type: 'Button' })) expect(cells(`${String(one.props.hotkey ?? '')}: ${String(one.props.label)}`)).toBeLessThanOrEqual(56)
  await ui.unmount()
})

test('the key line follows the ring off a Button that goes: h asks the ring back to the answer field, and a gone h is nothing with i named; after the last grade no field and the English mode named', async ($, on) => {
  const store = new Map<string, unknown>([['concepts', THREE_CONCEPTS]])
  const w = world(on, 'ok', null, true, store)
  w.engine = NEW
  // Beneath the plugin, a person's ring move lands (the plugin's own $.ui.focus this kit refuses, and logs).
  on('ui.focus', (_$, e, next) => (e.origin.kind === 'person' ? {} : next(e)))
  await start($)
  const ui = await pane($)
  await ui.press({ key: 'view-quiz' })
  w.answer = HINTED_QUESTIONS
  await pressStart(ui)
  await w.clock.settle()
  const person = (element: string) => $.ui.focus({ component: 'Pane', requestId: 'learn-notes', element, origin: { kind: 'person' } })
  // The ring on h, then h pressed: the hint shows, h goes, and the ring is asked back to the answer field, as the
  // practice's h does. Refused here, the ring is left on the gone h: on nothing, so the line names i, not Tab.
  await person('quiz-hint')
  expect(await keyLineOf(ui)).toBe('답 칸으로 · Esc: 대화로 · 글자 키는 영문으로')
  const asked = focusesOf(w).length
  await ui.press({ key: 'quiz-hint' })
  await w.clock.settle()
  expect(await ui.find({ type: 'Button', key: 'quiz-hint' })).toBeUndefined()
  expect(focusesOf(w).slice(asked)).toEqual([mineKey(store, 0)])
  expect(await keyLineOf(ui)).toBe('답 칸으로 · Esc: 대화로 · 글자 키는 영문으로')
  expect(await ui.find({ type: 'Button', key: 'quiz-type' })).toBeDefined()
  // In the field (a person's i or Tab): Tab and Esc.
  await person(mineKey(store, 0))
  expect(await keyLineOf(ui)).toBe('Tab: 버튼으로 · Esc: 대화로')
  w.answer = RIGHT
  await ui.input({ key: mineKey(store, 0), text: '답 하나' })
  await w.clock.settle()
  // The last grade with the ring in its field: the field goes, the done screen has none, and its next step is a letter.
  await person(mineKey(store, 1))
  expect(await keyLineOf(ui)).toBe('Tab: 버튼으로 · Esc: 대화로')
  await ui.input({ key: mineKey(store, 1), text: '답 둘' })
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: '2문제 중 2개 맞혔습니다' })).toBeDefined()
  expect(await keyLineOf(ui)).toBe('Esc: 대화로 돌아가기 · 글자 키는 영문으로')
  await ui.unmount()
})

for (const [kind, concepts, line] of [
  ['due', { 'c:클로저': DUE3['c:클로저']! }, '복습할 개념으로 내 코드에서 1문제를 냅니다.'],
  ['learned', { 'c:클로저': THREE_CONCEPTS['c:클로저'] }, '배운 개념으로 내 코드에서 1문제를 냅니다.'],
] as const) {
  test(`the start screen counts the questions a quiz can have: one concept, one question (${kind})`, async ($, on) => {
    const store = new Map<string, unknown>([['concepts', concepts]])
    const w = world(on, 'ok', null, true, store)
    w.engine = NEW
    await start($)
    const ui = await pane($)
    await ui.press({ key: 'view-quiz' })
    expect(await ui.find({ type: 'Text', text: line })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /3문제/ })).toBeUndefined()
    await ui.unmount()
  })
}

// 1.14.0 cross-review 1: a Progress is the engine's `<label> Running…` with no colour wherever the engine does not keep
// it (every surface but the terminal of 2.1.337 on); there the pane draws its own cyan `<label>…`, as 1.13.0 did.
for (const [surface, engine, drawn] of [
  ['desktop', NEW, 'Text'],
  ['vscode', NEW, 'Text'],
  ['terminal', '2.1.330', 'Text'],
  ['terminal', NEW, 'Progress'],
] as const) {
  test(`while the quiz is made on ${surface} ${engine}: the moving mark is the ${drawn === 'Text' ? "pane's own cyan Text, never an English Running…" : "engine's Progress"}`, async ($, on) => {
    const store = new Map<string, unknown>([['concepts', THREE_CONCEPTS]])
    const w = world(on, 'hold', null, true, store)
    w.engine = engine
    await start($)
    const ui = await pane($, surface)
    await ui.press({ key: 'view-quiz' })
    w.answer = THREE_QUESTIONS
    await pressStart(ui)
    await w.clock.settle()
    expect(await busyMark(ui, '문제를 만드는 중입니다')).toMatchObject({ drawn, color: 'cyan' })
    expect(await ui.find({ type: 'Text', text: /Running…/ })).toBeUndefined()
    w.release()
    await w.clock.settle()
    await ui.unmount()
  })
}

// 1.14.0 cross-review 1: every concept known, the pane's line writes the placeholder as every other place does.
test('every concept known: the quiz view says so, and how to take one back with /learn 모른다 개념 이름', async ($, on) => {
  const concepts = { 'c:클로저': { ...THREE_CONCEPTS['c:클로저'], knownAt: NOW - DAY } }
  const store = new Map<string, unknown>([['concepts', concepts]])
  const w = world(on, 'ok', null, true, store)
  w.engine = NEW
  await start($)
  const ui = await pane($)
  await ui.press({ key: 'view-quiz' })
  if (await ui.find({ type: 'Button', key: 'quiz-new' })) await ui.press({ key: 'quiz-new' })
  else await learn($, 'quiz')
  await w.clock.settle()
  expect(await ui.find({ type: 'Text', text: '모든 개념이 아는 개념이라 낼 문제가 없습니다 · 되돌리려면 /learn 모른다 개념 이름' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /개념이름/ })).toBeUndefined()
  expect(w.models.length).toBe(0)
  await ui.unmount()
})
