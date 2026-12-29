import { entryOf, needsAccount } from './accounting'
import { parseCsv, writeCsv } from './csv'

const REQUIRED = ['date', 'description', 'amount']

export class StatementFileError extends Error {}

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value)

const isAmount = (value) => /^-?\d{1,12}(\.\d{1,2})?$/.test(value) && Number(value) !== 0

const readLine = ({ date, description, amount, invoice = '' }, rowNumber) => {
  if (!isDate(date)) throw new StatementFileError(`Row ${rowNumber}: write the date as 2026-11-30.`)
  if (!description) throw new StatementFileError(`Row ${rowNumber}: the description is missing.`)
  if (!isAmount(amount)) throw new StatementFileError(`Row ${rowNumber}: write the amount as 1250.00, with a minus sign for money out.`)
  return { id: crypto.randomUUID(), date, text: description, cents: Math.round(Number(amount) * 100), invoice, account: null }
}

export const readStatement = (text) => {
  const [header = [], ...rows] = parseCsv(text)
  const columns = header.map((name) => name.toLowerCase())
  if (!REQUIRED.every((name) => columns.includes(name))) {
    throw new StatementFileError('The first row needs the columns date, description and amount.')
  }
  if (!rows.length) throw new StatementFileError('The file has no lines.')
  return rows.map((row, index) => readLine(Object.fromEntries(columns.map((name, column) => [name, row[column]])), index + 2))
}

export const writeJournal = (lines) =>
  writeCsv([
    ['date', 'debit', 'credit', 'amount', 'description', 'invoice'],
    ...lines
      .filter((line) => !needsAccount(line))
      .map((line) => {
        const { debit, credit, cents } = entryOf(line)
        return [line.date, debit, credit, (cents / 100).toFixed(2), line.text, line.invoice]
      }),
  ])
