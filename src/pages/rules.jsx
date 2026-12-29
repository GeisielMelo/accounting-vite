import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { accountLabel, removeRule, rulesOf } from '@/lib/accounting'
import { useOffice } from '@/office'

export function Rules({ client }) {
  const { office, change, linesOf } = useOffice()
  const lines = linesOf(client.id)

  return (
    <>
      <PageHeader title={`Rules for ${client.name}`} description="When a description contains the text, the line gets the account." />
      <Table className="stacked">
        <TableHeader>
          <TableRow>
            <TableHead>Description contains</TableHead>
            <TableHead>Account</TableHead>
            <TableHead>Used for</TableHead>
            <TableHead className="text-right">Lines filled in</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rulesOf(office.rules, client.id).map((rule) => (
            <TableRow key={rule.id}>
              <TableCell className="font-medium">{rule.text}</TableCell>
              <TableCell data-label="Account">{accountLabel(rule.account)}</TableCell>
              <TableCell data-label="Used for">{rule.clientId ? 'This client' : 'All clients'}</TableCell>
              <TableCell data-label="Lines filled in" className="text-right">
                {lines.filter((line) => line.rule?.id === rule.id).length}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="outline"
                  aria-label={`Remove the rule ${rule.text}`}
                  onClick={() => change(removeRule(office, rule.id), `Rule “${rule.text}” removed.`)}
                >
                  Remove
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="mt-3.5 text-sm text-muted-foreground">
        New rules are made while you review a statement. A rule for one client wins over a rule for all.
      </p>
    </>
  )
}
