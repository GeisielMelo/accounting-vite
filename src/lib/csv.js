export const parseCsv = (text) => {
  const rows = [['']]
  let quoted = false

  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    const row = rows.at(-1)
    if (quoted && char === '"' && text[index + 1] === '"') {
      row[row.length - 1] += '"'
      index++
    } else if (char === '"') quoted = !quoted
    else if (quoted) row[row.length - 1] += char
    else if (char === ',') row.push('')
    else if (char === '\n') rows.push([''])
    else if (char !== '\r') row[row.length - 1] += char
  }

  return rows.map((row) => row.map((cell) => cell.trim())).filter((row) => row.some(Boolean))
}

const isFormula = (value) => /^[=+\-@\t]/.test(value) && Number.isNaN(Number(value))

const writeCell = (value) => {
  const text = isFormula(String(value)) ? `'${value}` : String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const writeCsv = (rows) => rows.map((row) => row.map(writeCell).join(',')).join('\n') + '\n'
