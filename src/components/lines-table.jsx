import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { accountLabel, needsAccount } from '@/lib/accounting'
import { formatDay, formatMoney } from '@/lib/format'

const cell = 'max-sm:p-0'

export function LinesTable({ lines, selectedId, onSelect }) {
  return (
    <Table>
      <TableHeader className="max-sm:hidden">
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Bank statement</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Account</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map((line) => (
          <TableRow
            key={line.id}
            data-state={line.id === selectedId ? 'selected' : undefined}
            className="relative data-[state=selected]:bg-primary-soft max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:gap-y-1 max-sm:px-1.5 max-sm:py-3"
          >
            <TableCell className={`${cell} text-muted-foreground max-sm:order-4 max-sm:text-right`}>{formatDay(line.date)}</TableCell>
            <TableCell className={`${cell} whitespace-normal max-sm:order-1`}>
              <button
                type="button"
                aria-current={line.id === selectedId || undefined}
                onClick={() => onSelect(line.id)}
                className="block text-left font-medium wrap-anywhere outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
              >
                {line.text}
              </button>
              {line.invoice && <span className="text-[13px] text-muted-foreground">{line.invoice}</span>}
            </TableCell>
            <TableCell className={`${cell} text-right max-sm:order-2 max-sm:font-medium`}>{formatMoney(line.cents)}</TableCell>
            <TableCell className={`${cell} max-sm:order-3`}>
              {needsAccount(line) ? <Badge className="bg-destructive-soft text-destructive">Needs an account</Badge> : accountLabel(line.account)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
