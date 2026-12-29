import { describe, expect, it } from 'vitest'
import {
  addLines,
  chartWithTotals,
  countMatches,
  entryOf,
  findRule,
  newLinesOf,
  removeRule,
  setAccount,
  statementOf,
  suggestRuleText,
  totalsOf,
} from '@/lib/accounting'

const line = (id, text, cents, extra = {}) => ({ id, date: '2026-11-02', text, cents, invoice: '', account: null, ...extra })
const rule = (id, text, account, clientId = null) => ({ id, text, account, clientId })
const officeWith = (lines, rules = []) => ({ rules, lines: { a: lines, b: [line('b1', 'DAIRY LANE', -500)] } })
const accounts = (office, clientId = 'a') => statementOf(office, clientId).map((item) => item.account)

describe('rules', () => {
  it('ignores letter case', () => {
    expect(findRule(line('1', 'Rent 14 Mill Lane', -100), [rule('r', 'RENT', '5.2.1')]).id).toBe('r')
  })

  it('prefers the rule of the client, then the longest text', () => {
    const general = rule('general', 'FUEL STOP TWENTY', '5.2.7')
    const short = rule('short', 'FUEL', '5.1.1', 'a')
    const long = rule('long', 'FUEL STOP', '5.2.8', 'a')
    expect(findRule(line('1', 'FUEL STOP TWENTY', -100), [general, short]).id).toBe('short')
    expect(findRule(line('1', 'FUEL STOP TWENTY', -100), [general, short, long]).id).toBe('long')
  })

  it('never uses a rule of another client', () => {
    expect(accounts(officeWith([line('1', 'DAIRY LANE', -100)], [rule('r', 'DAIRY', '5.1.1', 'b')]))).toEqual([null])
  })

  it('lets an account chosen by hand win over a rule', () => {
    expect(accounts(officeWith([line('1', 'RENT', -100, { account: '5.1.1' })], [rule('r', 'RENT', '5.2.1')]))).toEqual(['5.1.1'])
  })

  it('suggests the description without the numbers that change', () => {
    expect(suggestRuleText('FUEL STOP 22')).toBe('FUEL STOP')
    expect(suggestRuleText('PAYROLL NOV A')).toBe('PAYROLL')
    expect(suggestRuleText('DAIRY LANE SUPPLY')).toBe('DAIRY LANE SUPPLY')
  })
})

describe('setting an account', () => {
  const lines = [line('1', 'DAIRY LANE', -100), line('2', 'DAIRY LANE', -200), line('3', 'OVEN SERVICE', -300)]

  it('changes one line when no rule is asked for', () => {
    const office = setAccount(officeWith(lines), { clientId: 'a', lineId: '1', account: '5.1.1' })
    expect(accounts(office)).toEqual(['5.1.1', null, null])
    expect(office.rules).toEqual([])
  })

  it('fills in every matching line of that client only when a rule is made', () => {
    const office = setAccount(officeWith(lines), { clientId: 'a', lineId: '1', account: '5.1.1', ruleText: ' dairy lane ' })
    expect(accounts(office)).toEqual(['5.1.1', '5.1.1', null])
    expect(accounts(office, 'b')).toEqual([null])
  })

  it('updates the rule instead of repeating it', () => {
    const first = setAccount(officeWith(lines), { clientId: 'a', lineId: '1', account: '5.1.1', ruleText: 'DAIRY' })
    const second = setAccount(first, { clientId: 'a', lineId: '2', account: '5.2.8', ruleText: 'dairy' })
    expect(second.rules).toHaveLength(1)
    expect(accounts(second)).toEqual(['5.2.8', '5.2.8', null])
  })

  it('still sets the line when the rule text does not match it', () => {
    const office = setAccount(officeWith(lines), { clientId: 'a', lineId: '3', account: '5.2.8', ruleText: 'DAIRY' })
    expect(accounts(office)).toEqual(['5.2.8', '5.2.8', '5.2.8'])
  })

  it('counts only the lines a new rule can reach', () => {
    const office = officeWith([...lines, line('4', 'DAIRY LANE', -1, { account: '5.2.1' })])
    expect(countMatches(statementOf(office, 'a'), 'dairy')).toBe(2)
  })

  it('asks for an account again when the rule goes away', () => {
    const office = setAccount(officeWith(lines), { clientId: 'a', lineId: '1', account: '5.1.1', ruleText: 'DAIRY' })
    expect(accounts(removeRule(office, office.rules[0].id))).toEqual([null, null, null])
  })
})

describe('double entry', () => {
  it('credits the bank for money out and debits it for money in', () => {
    expect(entryOf({ cents: -500, account: '5.2.1' })).toEqual({ debit: '5.2.1', credit: '1.1.1', cents: 500 })
    expect(entryOf({ cents: 500, account: '4.1.1' })).toEqual({ debit: '1.1.1', credit: '4.1.1', cents: 500 })
  })

  it('adds each entry to the account and its parents, and leaves out open lines', () => {
    const { accounts: chart, total } = chartWithTotals([
      line('1', 'RENT', -1000, { account: '5.2.1' }),
      line('2', 'POWER', -200, { account: '5.2.2' }),
      line('3', 'CARDS', 5000, { account: '4.1.1' }),
      line('4', 'UNKNOWN', -999),
    ])
    const of = (code) => chart.find((account) => account.code === code)
    expect(of('5.2')).toMatchObject({ debits: 1200, credits: 0 })
    expect(of('5')).toMatchObject({ debits: 1200, credits: 0 })
    expect(of('1.1.1')).toMatchObject({ debits: 5000, credits: 1200 })
    const top = chart.filter((account) => account.depth === 1)
    expect(top.reduce((sum, account) => sum + account.debits, 0)).toBe(total)
    expect(top.reduce((sum, account) => sum + account.credits, 0)).toBe(total)
    expect(total).toBe(6200)
  })

  it('closes the statement with opening, money in and money out', () => {
    expect(totalsOf([line('1', 'A', -300), line('2', 'B', 1000)], 500)).toEqual({ opening: 500, moneyIn: 1000, moneyOut: -300, closing: 1200 })
  })
})

describe('importing', () => {
  const fee = line('1', 'FEE', -100)

  it('skips lines already there, but keeps a second equal charge', () => {
    expect(newLinesOf([fee], [fee])).toEqual([])
    expect(newLinesOf([fee], [fee, { ...fee, id: '2' }]).map((item) => item.id)).toEqual(['2'])
    expect(newLinesOf([], [fee, { ...fee, id: '2' }])).toHaveLength(2)
  })

  it('keeps the statement in date order', () => {
    const office = addLines(officeWith([line('1', 'A', 1, { date: '2026-11-20' })]), 'a', [line('2', 'B', 1, { date: '2026-11-03' })])
    expect(office.lines.a.map((item) => item.id)).toEqual(['2', '1'])
  })
})
