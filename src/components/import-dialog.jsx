import { useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table'
import sample from '@/data/statements/sample.csv?raw'
import { addLines, findRule, newLinesOf, rulesOf } from '@/lib/accounting'
import { countOf, formatDay, formatMoney } from '@/lib/format'
import { readStatement, StatementFileError } from '@/lib/statement-file'
import { useOffice } from '@/office'

const PREVIEW_SIZE = 6

const describe = ({ lines, skipped, known }) => {
  if (!lines.length) return 'Every line in this file is already in the statement.'
  const news = `${countOf(lines.length, 'new line')}. The rules already know the account for ${known}.`
  return skipped ? `${news} ${countOf(skipped, 'line')} already in the statement will be skipped.` : news
}

export function ImportDialog({ client, onClose }) {
  const { office, change } = useOffice()
  const [found, setFound] = useState(null)
  const [error, setError] = useState(null)

  const read = (text) => {
    try {
      const incoming = readStatement(text)
      const lines = newLinesOf(office.lines[client.id], incoming)
      const rules = rulesOf(office.rules, client.id)
      setFound({ lines, skipped: incoming.length - lines.length, known: lines.filter((line) => findRule(line, rules)).length })
      setError(null)
    } catch (problem) {
      if (!(problem instanceof StatementFileError)) throw problem
      setError(problem.message)
    }
  }

  const confirm = () => {
    change(addLines(office, client.id, found.lines), `${countOf(found.lines.length, 'line')} imported.`)
    onClose()
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Import statement</DialogTitle>
          <DialogDescription>
            {found ? describe(found) : 'Pick a .csv file with the columns date, description, amount and, if there is one, invoice.'}
          </DialogDescription>
        </DialogHeader>

        {found ? (
          <>
            <Table>
              <TableBody>
                {found.lines.slice(0, PREVIEW_SIZE).map((line) => (
                  <TableRow key={line.id}>
                    <TableCell className="text-muted-foreground">{formatDay(line.date)}</TableCell>
                    <TableCell className="whitespace-normal wrap-anywhere">{line.text}</TableCell>
                    <TableCell className="text-right">{formatMoney(line.cents)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {found.lines.length > PREVIEW_SIZE && <p className="text-sm text-muted-foreground">And {found.lines.length - PREVIEW_SIZE} more.</p>}
            <DialogFooter>
              <Button variant="outline" onClick={() => setFound(null)}>
                Back
              </Button>
              <Button disabled={!found.lines.length} onClick={confirm}>
                Import {countOf(found.lines.length, 'line')}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <div className="grid justify-items-start gap-2.5 rounded-lg border border-dashed p-4.5">
              <Label htmlFor="file">Bank file</Label>
              <Input id="file" type="file" accept=".csv,text/csv" onChange={async (event) => read((await event.target.files[0]?.text()) ?? '')} />
              <Button variant="outline" onClick={() => read(sample)}>
                Use a sample file
              </Button>
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
