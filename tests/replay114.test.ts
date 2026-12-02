import { describe, expect, test } from 'claude-code/testing'
import { capKnownNames, holdsName, nameCode, pairLangOf, parseTeamFile, ruleAvoidsOf, ruleGradeCap, ruleProof, singleDefs } from '../hooks/notes'
import { REPLAY_114 } from './fixtures/replay114'

/** The rule names a made practice's example asks for (the four team rules of the samples). */
const USES = ['log.info', 'apiRequest', 'api_request', 'toDateText', 'to_date_text', 'config']

/**
 * What gradeDrill's code path decides for one recorded answer (1.14.0 G6), from the inputs gradeDrill reads: the
 * practice line in the sample's file (its line above and below), the file as the drill file, the sample's other files
 * as the note's other changes, and the team file's avoid names for the rule's use name.
 */
function decide(row: (typeof REPLAY_114.rows)[number], rules: ReturnType<typeof parseTeamFile>['rules']) {
  const files = REPLAY_114.samples[row.sample]!
  const file = files.find(one => one.path === row.file)!
  const lines = file.after.split('\n')
  const at = lines.findIndex(one => one.trim() === row.line.trim())
  const lang = pairLangOf(file.path)
  const use = USES.find(one => holdsName(nameCode(row.example, lang), one)) ?? ''
  const drill = { line: row.line, example: row.example, file: file.path, n: at + 1, above: lines[at - 1], below: lines[at + 1] }
  const others = files.filter(one => one !== file).map(one => `@@ -0,0 +1,${one.after.split('\n').length} @@\n` + one.after.split('\n').map(l => '+' + l).join('\n'))
  const found = ruleGradeCap(drill, use, row.answer.trim(), capKnownNames(others, file.after), lang, file.after, ruleAvoidsOf(rules, use))
  const proof = found === undefined ? ruleProof(drill, row.answer.trim(), lang, singleDefs(drill, lang, file.after, others)) : undefined
  const how = proof ? `proof-${proof.how}` : found?.why === 'rule-use' ? 'code-wrong' : found ? `ceiling-${found.why}` : 'model'
  return { how, found: found ?? null, proof: proof ?? null }
}

describe('1.14.0 G6: the 440 recorded team-rule answers replayed through the code path (tests/fixtures/replay114.ts)', () => {
  const rules = parseTeamFile(REPLAY_114.teamMd).rules
  const got = REPLAY_114.rows.map(row => ({ row, ...decide(row, rules) }))

  test('all 440 answers are read, each the way the frozen replay recorded it', () => {
    expect(got.length).toBe(440)
    const differ = got.filter(one => JSON.stringify([one.how, one.found, one.proof]) !== JSON.stringify([one.row.how, one.row.found, one.row.proof]))
    expect(differ.map(one => one.row.id)).toEqual([])
  })

  test('no proof on an answer that is not a keep; no finding on a keep', () => {
    expect(got.filter(one => one.row.kind !== 'keep' && one.how.startsWith('proof')).map(one => one.row.id)).toEqual([])
    expect(got.filter(one => one.row.kind === 'keep' && one.how !== 'model' && !one.how.startsWith('proof')).map(one => one.row.id)).toEqual([])
  })

  test('code decides about half of them, as recorded (248 of 440: 58 proofs, 190 rule-use)', () => {
    expect(got.filter(one => one.how.startsWith('proof')).length).toBe(58)
    expect(got.filter(one => one.how === 'code-wrong').length).toBe(190)
  })
})
