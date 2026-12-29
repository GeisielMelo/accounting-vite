import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { needsAccount } from '@/lib/accounting'
import { downloadText } from '@/lib/download'
import { countOf } from '@/lib/format'
import { writeJournal } from '@/lib/statement-file'

export function ExportDialog({ client, lines, onClose }) {
  const journal = writeJournal(lines)
  const open = lines.filter(needsAccount).length
  const ready = lines.length - open

  const download = () => {
    downloadText(`journal-${client.id}.csv`, journal)
    onClose()
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Export journal</DialogTitle>
          <DialogDescription>{countOf(ready, 'entry', 'entries')}, one per line.</DialogDescription>
        </DialogHeader>
        {open > 0 && <p className="text-sm text-destructive">{countOf(open, 'line')} without an account will be left out.</p>}
        <pre tabIndex={0} aria-label="Journal" className="max-h-72 overflow-auto rounded-lg bg-muted p-3 font-mono text-[13px]">
          {journal}
        </pre>
        <DialogFooter>
          <Button disabled={!ready} onClick={download}>
            Download CSV
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
