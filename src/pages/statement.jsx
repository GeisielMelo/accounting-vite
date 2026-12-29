import { useState } from 'react'
import { ExportDialog } from '@/components/export-dialog'
import { ImportDialog } from '@/components/import-dialog'
import { Message } from '@/components/message'
import { PageHeader } from '@/components/page-header'
import { Review } from '@/components/review'
import { StatementSummary } from '@/components/statement-summary'
import { Button } from '@/components/ui/button'
import { formatPeriod } from '@/lib/format'
import { useOffice } from '@/office'

export function Statement({ client }) {
  const lines = useOffice().linesOf(client.id)
  const [dialog, setDialog] = useState(null)
  const close = () => setDialog(null)
  const importButton = (
    <Button size="lg" variant={lines.length ? 'outline' : 'default'} onClick={() => setDialog('import')}>
      Import statement
    </Button>
  )

  return (
    <>
      <PageHeader title={client.name} description={[client.bank, formatPeriod(lines)].filter(Boolean).join(', ')}>
        {lines.length > 0 && (
          <>
            {importButton}
            <Button size="lg" onClick={() => setDialog('export')}>
              Export journal
            </Button>
          </>
        )}
      </PageHeader>

      {lines.length ? (
        <>
          <StatementSummary lines={lines} openingCents={client.openingCents} />
          <Review client={client} lines={lines} />
        </>
      ) : (
        <Message title="No statement yet" description="Import the bank file and the rules fill in the accounts they know.">
          {importButton}
        </Message>
      )}

      {dialog === 'import' && <ImportDialog client={client} onClose={close} />}
      {dialog === 'export' && <ExportDialog client={client} lines={lines} onClose={close} />}
    </>
  )
}
