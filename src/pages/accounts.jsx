import { PageHeader } from '@/components/page-header'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { chartWithTotals, needsAccount } from '@/lib/accounting'
import { countOf, formatMoney, formatPeriod } from '@/lib/format'
import { useOffice } from '@/office'

const rowStyles = {
  1: 'font-semibold [&>td]:pt-4.5',
  2: 'font-medium [&>td:first-child]:pl-4 sm:[&>td:first-child]:pl-7',
  3: '[&>td:first-child]:pl-6 sm:[&>td:first-child]:pl-12',
}

const side = 'text-right max-sm:hidden'

function Balance({ debits, credits }) {
  const balance = debits - credits
  return (
    <>
      {formatMoney(Math.abs(balance))}{' '}
      <span className="inline-block w-5 text-left text-muted-foreground">{balance > 0 ? 'Dr' : balance < 0 ? 'Cr' : ''}</span>
    </>
  )
}

export function Accounts({ client }) {
  const lines = useOffice().linesOf(client.id)
  const { accounts, total } = chartWithTotals(lines)
  const open = lines.filter(needsAccount).length
  const description = lines.length ? `${client.name}, movements in ${formatPeriod(lines)}.` : `${client.name}, no movements yet.`

  return (
    <>
      <PageHeader
        title="Chart of accounts"
        description={open ? `${description} Totals leave out ${countOf(open, 'line')} without an account.` : description}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Account</TableHead>
            <TableHead className={side}>Debits</TableHead>
            <TableHead className={side}>Credits</TableHead>
            <TableHead className="text-right">Balance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {accounts.map((account) => (
            <TableRow key={account.code} className={rowStyles[account.depth]}>
              <TableCell className="whitespace-normal">
                <span className="inline-block w-12 font-normal text-muted-foreground">{account.code}</span>
                {account.name}
              </TableCell>
              <TableCell className={side}>{account.debits > 0 && formatMoney(account.debits)}</TableCell>
              <TableCell className={side}>{account.credits > 0 && formatMoney(account.credits)}</TableCell>
              <TableCell className="text-right">
                <Balance {...account} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter className="border-t-4 border-double border-destructive bg-transparent">
          <TableRow>
            <TableCell>Debits equal credits</TableCell>
            <TableCell className={side}>{formatMoney(total)}</TableCell>
            <TableCell className={side}>{formatMoney(total)}</TableCell>
            <TableCell className="text-right">
              <Balance debits={total} credits={total} />
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </>
  )
}
