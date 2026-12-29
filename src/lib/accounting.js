import { ACCOUNTS, CHECKING_ACCOUNT } from '@/data/accounts'

export const RULE_TEXT_MIN = 3

const names = new Map(ACCOUNTS.map(({ code, name }) => [code, name]))
const depthOf = (code) => code.split('.').length
const ancestorsOf = (code) => code.split('.').map((_, index, parts) => parts.slice(0, index + 1).join('.'))

export const accountLabel = (code) => `${code} ${names.get(code)}`

export const ACCOUNT_GROUPS = ACCOUNTS.filter(({ code }) => depthOf(code) === 1).map(({ code, name }) => ({
  name,
  accounts: ACCOUNTS.filter((account) => account.code.startsWith(`${code}.`) && depthOf(account.code) === 3 && account.code !== CHECKING_ACCOUNT),
}))

const matches = (rule, line) => line.text.toUpperCase().includes(rule.text.toUpperCase())

export const rulesOf = (rules, clientId) => rules.filter((rule) => !rule.clientId || rule.clientId === clientId)

const moreSpecific = (a, b) => Boolean(b.clientId) - Boolean(a.clientId) || b.text.length - a.text.length

export const findRule = (line, rules) => rules.filter((rule) => matches(rule, line)).sort(moreSpecific)[0] ?? null

export const resolveLine = (line, rules) => {
  const rule = line.account ? null : findRule(line, rules)
  return { ...line, rule, account: line.account ?? rule?.account ?? null }
}

export const statementOf = (office, clientId) => {
  const rules = rulesOf(office.rules, clientId)
  return office.lines[clientId].map((line) => resolveLine(line, rules))
}

export const needsAccount = (line) => !line.account

export const entryOf = ({ cents, account }) => ({
  debit: cents < 0 ? account : CHECKING_ACCOUNT,
  credit: cents < 0 ? CHECKING_ACCOUNT : account,
  cents: Math.abs(cents),
})

export const totalsOf = (lines, openingCents) => {
  const sum = (test) => lines.filter(test).reduce((total, line) => total + line.cents, 0)
  const moneyIn = sum((line) => line.cents > 0)
  const moneyOut = sum((line) => line.cents < 0)
  return { opening: openingCents, moneyIn, moneyOut, closing: openingCents + moneyIn + moneyOut }
}

export const chartWithTotals = (lines) => {
  const totals = new Map(ACCOUNTS.map(({ code }) => [code, { debits: 0, credits: 0 }]))
  const post = (code, side, cents) => ancestorsOf(code).forEach((parent) => (totals.get(parent)[side] += cents))

  const entries = lines.filter((line) => !needsAccount(line)).map(entryOf)
  entries.forEach(({ debit, credit, cents }) => {
    post(debit, 'debits', cents)
    post(credit, 'credits', cents)
  })

  return {
    accounts: ACCOUNTS.map((account) => ({ ...account, ...totals.get(account.code), depth: depthOf(account.code) })),
    total: entries.reduce((sum, entry) => sum + entry.cents, 0),
  }
}

export const suggestRuleText = (text) => text.replace(/\s+(\d{2,}|[A-Z]{3} [A-Z])$/, '')

export const countMatches = (lines, text) => lines.filter((line) => line.rule || needsAccount(line)).filter((line) => matches({ text }, line)).length

export const setAccount = (office, { clientId, lineId, account, ruleText }) => {
  const text = ruleText?.trim().toUpperCase()
  const rules = text ? saveRule(office.rules, { text, account, clientId }) : office.rules

  const applyTo = (line) => {
    const withRule = resolveLine({ ...line, account: null }, rulesOf(rules, clientId))
    return { ...line, account: text && withRule.account === account ? null : account }
  }

  return {
    rules,
    lines: { ...office.lines, [clientId]: office.lines[clientId].map((line) => (line.id === lineId ? applyTo(line) : line)) },
  }
}

const saveRule = (rules, { text, account, clientId }) => {
  const existing = rules.find((rule) => rule.clientId === clientId && rule.text === text)
  return existing
    ? rules.map((rule) => (rule === existing ? { ...rule, account } : rule))
    : [...rules, { id: crypto.randomUUID(), text, account, clientId }]
}

export const removeRule = (office, ruleId) => ({ ...office, rules: office.rules.filter((rule) => rule.id !== ruleId) })

const identityOf = ({ date, text, cents, invoice }) => JSON.stringify([date, text, cents, invoice])

export const newLinesOf = (existing, incoming) => {
  const seen = new Map()
  existing.map(identityOf).forEach((key) => seen.set(key, (seen.get(key) ?? 0) + 1))
  return incoming.filter((line) => {
    const key = identityOf(line)
    const left = seen.get(key) ?? 0
    seen.set(key, left - 1)
    return left <= 0
  })
}

export const addLines = (office, clientId, lines) => ({
  ...office,
  lines: { ...office.lines, [clientId]: [...office.lines[clientId], ...lines].sort((a, b) => a.date.localeCompare(b.date)) },
})
