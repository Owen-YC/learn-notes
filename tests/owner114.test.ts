// 1.14.0 (주인 결정, 교차 검토 물음 3): the quiz examples go back to the placeholder '내 답'. The phone's quiz footer
// (new in 1.14.0) shows `예: /learn 퀴즈 N 내 답` with N the question being answered, and the cloud session's line is
// 1.13.0's byte for byte. Typed exactly as shown, the placeholder is never graded: no model call, nothing stored.
// Display only: nothing here asks a model differently or stores anything new.

import { expect, test } from 'claude-code/testing'
import { EDIT_A, PANE_PROPS, THREE_CONCEPTS, THREE_QUESTIONS, cells, finish, learn, pane, pressStart, start, turn, world } from './flowkit'

/** The cloud session's no-pane line, as 1.13.0 (1f686f8) wrote it. */
const CLOUD_113 =
  '이 화면에는 패널을 띄울 수 없어 마지막 노트를 여기에 적습니다. 이 세션은 클라우드 컴퓨터에서 돌아 지금 보는 화면에는 패널이 없습니다 · 여기서는 /learn 복습 · /learn 퀴즈 1 내 답 · /learn 질문으로 대화창에서 배웁니다.'
const QUIZ_USAGE_TEXT = '쓰는 법: /learn 퀴즈 (풀던 문제 · 없으면 새 문제) · /learn 퀴즈 내 답 (또는 2 내 답) · 힌트 (힌트 2) · 정답 · 새로 · 맞음 1 · 틀림 2 · 팀 (팀 용어만)'
const WRONG = '판정: 틀림\n피드백: 아닙니다.'

/** A quiz of three made in the terminal pane; the world and the store. */
async function quizMade($: Parameters<typeof start>[0], on: Parameters<typeof world>[0]) {
  const store = new Map<string, unknown>([['concepts', THREE_CONCEPTS]])
  const w = world(on, 'ok', null, true, store)
  await start($)
  const ui = await pane($)
  await ui.press({ key: 'view-quiz' })
  w.answer = THREE_QUESTIONS
  await pressStart(ui)
  await w.clock.settle()
  await ui.unmount()
  return { w, store }
}

const phone = ($: Parameters<typeof start>[0]) =>
  $.ui.mount({ plugin: 'learn-notes', surface: 'mobile', component: 'Pane', requestId: 'learn-notes', props: PANE_PROPS })

test('the phone: the example under each question is the placeholder 내 답 with that question\'s number, never a made-up answer', async ($, on) => {
  await quizMade($, on)
  for (const n of [1, 2, 3]) {
    const ui = await phone($)
    const example = (await ui.find({ type: 'Text', text: `예: /learn 퀴즈 ${n} 내 답` }))!
    expect(example).toBeDefined()
    expect(example.props.dimColor).toBe(true)
    expect(cells(example.text)).toBeLessThanOrEqual(56)
    expect(await ui.find({ type: 'Text', text: /안녕, 민수/ })).toBeUndefined()
    // Graded by hand on the phone: the next question's example follows.
    await ui.press({ key: 'quiz-answer' })
    await ui.press({ key: 'quiz-right' })
    await ui.unmount()
  }
})

test('the cloud session with no pane: the line is 1.13.0\'s, byte for byte', async ($, on) => {
  const w = world(on, 'ok', null, false, new Map(), { CLAUDE_CODE_REMOTE: 'true' })
  w.surfaces = []
  await turn($, () => $.tool.call(EDIT_A))
  await finish(w)
  const shown = (await learn($, '')).text ?? ''
  expect(shown.startsWith(CLOUD_113)).toBe(true)
  expect(shown).not.toContain('안녕, 민수')
})

test('the example typed as shown, any question number, through 퀴즈 or 복습: never graded, no model call, nothing stored', async ($, on) => {
  const { w, store } = await quizMade($, on)
  const before = JSON.stringify(store.get('quiz'))
  const activity = JSON.stringify(store.get('activity') ?? {})
  // Graded, it would be a miss: a model call and a wrong answer stored for a word never meant as one.
  w.answer = WRONG
  const calls = w.models.length
  for (const word of ['퀴즈', '복습', 'quiz']) {
    for (const n of [1, 2, 3, 7]) {
      expect((await learn($, `${word} ${n} 내 답`)).text).toBe(`'내 답' 자리에 떠올린 답을 적어 보내 주세요: /learn 퀴즈 ${n} (떠올린 답)`)
    }
    expect((await learn($, `${word} 내 답`)).text).toBe(QUIZ_USAGE_TEXT)
  }
  expect(w.models).toHaveLength(calls)
  expect(JSON.stringify(store.get('quiz'))).toBe(before)
  expect(JSON.stringify(store.get('activity') ?? {})).toBe(activity)
})
