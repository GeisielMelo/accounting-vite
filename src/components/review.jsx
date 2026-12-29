import { useState } from 'react'
import { EntryForm } from '@/components/entry-form'
import { LinesTable } from '@/components/lines-table'
import { Message } from '@/components/message'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useMediaQuery } from '@/hooks/use-media-query'
import { needsAccount, setAccount, statementOf } from '@/lib/accounting'
import { formatDay, formatMoney } from '@/lib/format'
import { useOffice } from '@/office'

const WIDE = '(width >= 80rem)'

const lineDetails = (line) => [formatDay(line.date), line.invoice].filter(Boolean).join(', ')

const search = (lines, query) => {
  const wanted = query.trim().toLowerCase()
  return lines.filter((line) =>
    [line.text, line.invoice, formatMoney(line.cents), (line.cents / 100).toFixed(2)].some((value) => value.toLowerCase().includes(wanted)),
  )
}

const describeSave = (filled, ruleText) => {
  if (!ruleText) return 'Account saved.'
  return filled > 1 ? `Rule saved. It filled in ${filled} lines.` : 'Rule and account saved.'
}

export function Review({ client, lines }) {
  const { office, change } = useOffice()
  const isWide = useMediaQuery(WIDE)
  const open = lines.filter(needsAccount)
  const [view, setView] = useState(open.length ? 'open' : 'all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [justSaved, setJustSaved] = useState(false)

  const selected = lines.find((line) => line.id === selectedId) ?? open[0]
  const shown = search(view === 'open' ? open : lines, query)

  const select = (lineId) => {
    setSelectedId(lineId)
    setIsSheetOpen(true)
    setJustSaved(false)
  }

  const save = ({ account, ruleText }) => {
    const next = setAccount(office, { clientId: client.id, lineId: selected.id, account, ruleText })
    const left = statementOf(next, client.id).filter(needsAccount).length
    change(next, describeSave(open.length - left, ruleText))
    setSelectedId(null)
    setJustSaved(true)
    if (!left) setIsSheetOpen(false)
  }

  const form = selected && <EntryForm key={selected.id} client={client} lines={lines} line={selected} autoFocus={justSaved} onSave={save} />

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_372px]">
      <section aria-label="Statement lines">
        <div className="mb-2.5 flex flex-wrap gap-2.5">
          <ToggleGroup type="single" variant="outline" aria-label="Lines to show" value={view} onValueChange={(value) => value && setView(value)}>
            <ToggleGroupItem value="open" className="h-10 px-3">
              To review {open.length}
            </ToggleGroupItem>
            <ToggleGroupItem value="all" className="h-10 px-3">
              All {lines.length}
            </ToggleGroupItem>
          </ToggleGroup>
          <Input
            type="search"
            className="h-10 w-auto flex-[1_1_200px]"
            placeholder="Search description, invoice or amount"
            aria-label="Search lines"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {shown.length > 0 && <LinesTable lines={shown} selectedId={selected?.id} onSelect={select} />}
        {!shown.length && query && (
          <Message title="No line matches your search" description="Try part of the description or the amount.">
            <Button variant="outline" onClick={() => setQuery('')}>
              Clear search
            </Button>
          </Message>
        )}
        {!shown.length && !query && (
          <Message title="Nothing left to review" description="Every line has an account. The journal is ready to export.">
            <Button variant="outline" onClick={() => setView('all')}>
              See all lines
            </Button>
          </Message>
        )}
      </section>

      {isWide ? (
        <aside aria-label="Entry" className="sticky top-5 grid gap-4.5 rounded-xl border bg-card p-5">
          <div>
            <h2 className="text-[17px] font-semibold wrap-anywhere">{selected?.text ?? 'Entry'}</h2>
            <p className="text-sm text-muted-foreground">{selected ? lineDetails(selected) : 'Pick a line to see its debit and credit.'}</p>
          </div>
          {form}
        </aside>
      ) : (
        <Sheet open={isSheetOpen && Boolean(selected)} onOpenChange={setIsSheetOpen}>
          <SheetContent className="overflow-y-auto data-[side=right]:w-full sm:max-w-md">
            <SheetHeader>
              <SheetTitle className="pr-8 text-[17px] wrap-anywhere">{selected?.text}</SheetTitle>
              <SheetDescription>{selected && lineDetails(selected)}</SheetDescription>
            </SheetHeader>
            <div className="px-4 pb-6">{form}</div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}
