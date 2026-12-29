import { describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { readStatement, StatementFileError, writeJournal } from '@/lib/statement-file'

const file = (...rows) => ['date,description,amount,invoice', ...rows].join('\n')

describe('reading a statement', () => {
  it('reads quoted commas, Windows line breaks and columns in any order', () => {
    const [line] = readStatement('Amount,Date,Description\r\n-12.3,2026-11-05,"SMITH, SONS ""CO"""\r\n')
    expect(line).toMatchObject({ cents: -1230, date: '2026-11-05', text: 'SMITH, SONS "CO"', invoice: '', account: null })
  })

  it('keeps cents exact', () => {
    expect(readStatement(file('2026-11-05,A,1.15,', '2026-11-05,B,-4.35,')).map((line) => line.cents)).toEqual([115, -435])
  })

  it.each([
    ['a missing column', 'date,description\n2026-11-05,A', /columns date/],
    ['an empty file', '', /columns date/],
    ['no lines', file(), /no lines/],
    ['a day that does not exist', file('2026-02-31,A,1.00,'), /Row 2.*date/],
    ['a date in another order', file('11/05/2026,A,1.00,'), /Row 2.*date/],
    ['a missing description', file('2026-11-05,A,1.00,', '2026-11-05,,1.00,'), /Row 3.*description/],
    ['a comma in the amount', file('2026-11-05,A,"1,000.00",'), /Row 2.*amount/],
    ['a zero amount', file('2026-11-05,A,0.00,'), /Row 2.*amount/],
    ['a short row', file('2026-11-05,A'), /Row 2.*amount/],
  ])('refuses %s', (_, text, message) => {
    expect(() => readStatement(text)).toThrow(StatementFileError)
    expect(() => readStatement(text)).toThrow(message)
  })
})

describe('writing the journal', () => {
  const line = { date: '2026-11-05', text: 'SMITH, SONS', cents: -1230, invoice: '', account: '5.1.1' }

  it('writes debit and credit, and leaves out lines without an account', () => {
    const rows = parseCsv(writeJournal([line, { ...line, account: null }]))
    expect(rows).toHaveLength(2)
    expect(rows[1]).toEqual(['2026-11-05', '5.1.1', '1.1.1', '12.30', 'SMITH, SONS', ''])
  })

  it('stops a description from running as a spreadsheet formula', () => {
    expect(writeJournal([{ ...line, text: '=1+1' }])).toContain(",'=1+1,")
  })
})
