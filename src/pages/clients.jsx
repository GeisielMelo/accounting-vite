import { Link } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CLIENTS } from '@/data/clients'
import { needsAccount } from '@/lib/accounting'
import { countOf } from '@/lib/format'
import { useOffice } from '@/office'

function Status({ lines, open }) {
  if (!lines) return <Badge variant="secondary">No statement yet</Badge>
  if (open) return <Badge className="bg-destructive-soft text-destructive">{open} to review</Badge>
  return <Badge className="bg-primary-soft text-primary">Ready to export</Badge>
}

export function Clients() {
  const { linesOf } = useOffice()
  const clients = CLIENTS.map((client) => {
    const lines = linesOf(client.id)
    return { ...client, lines: lines.length, open: lines.filter(needsAccount).length }
  })
  const open = clients.reduce((total, client) => total + client.open, 0)

  return (
    <>
      <PageHeader title={open ? `${countOf(open, 'line')} to review` : 'Everything is reviewed'} description={countOf(clients.length, 'client')} />
      <Table className="stacked">
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead>Tax ID</TableHead>
            <TableHead>Bank account</TableHead>
            <TableHead className="text-right">Statement lines</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client.id} className="relative">
              <TableCell className="py-3">
                <Link
                  to={`/${client.id}`}
                  className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                >
                  {client.name}
                </Link>
              </TableCell>
              <TableCell data-label="Tax ID">{client.taxId}</TableCell>
              <TableCell data-label="Bank account">{client.bank}</TableCell>
              <TableCell data-label="Statement lines" className="text-right">
                {client.lines}
              </TableCell>
              <TableCell data-label="Status">
                <Status lines={client.lines} open={client.open} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}
