import { createContext, use, useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CLIENTS } from '@/data/clients'
import { RULES } from '@/data/rules'
import { statementOf } from '@/lib/accounting'
import { readStatement } from '@/lib/statement-file'

const statements = import.meta.glob('./data/statements/*.csv', { query: '?raw', import: 'default', eager: true })

const sampleLines = (clientId) => {
  const file = statements[`./data/statements/${clientId}.csv`]
  return file ? readStatement(file) : []
}

export const createOffice = () => ({
  rules: RULES,
  lines: Object.fromEntries(CLIENTS.map(({ id }) => [id, sampleLines(id)])),
})

const OfficeContext = createContext(null)

export const useOffice = () => use(OfficeContext)

export function OfficeProvider({ children }) {
  const [office, setOffice] = useState(createOffice)

  const change = useCallback(
    (next, message) => {
      setOffice(next)
      toast(message, { id: 'change', action: { label: 'Undo', onClick: () => setOffice(office) } })
    },
    [office],
  )

  const value = useMemo(() => ({ office, change, linesOf: (clientId) => statementOf(office, clientId) }), [office, change])

  return <OfficeContext value={value}>{children}</OfficeContext>
}
