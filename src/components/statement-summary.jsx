import { Progress } from '@/components/ui/progress'
import { needsAccount, totalsOf } from '@/lib/accounting'
import { countOf, formatMoney } from '@/lib/format'

export function StatementSummary({ lines, openingCents }) {
  const { opening, moneyIn, moneyOut, closing } = totalsOf(lines, openingCents)
  const open = lines.filter(needsAccount).length
  const figures = { Opening: opening, 'Money in': moneyIn, 'Money out': moneyOut, Closing: closing }

  return (
    <section className="mb-5 grid grid-cols-2 items-end gap-x-8 gap-y-3.5 border-y py-4 sm:grid-cols-4 xl:grid-cols-[repeat(4,auto)_minmax(180px,1.4fr)]">
      {Object.entries(figures).map(([name, cents]) => (
        <dl key={name}>
          <dt className="text-sm text-muted-foreground">{name}</dt>
          <dd className="text-xl font-semibold tracking-tight">{formatMoney(cents)}</dd>
        </dl>
      ))}
      <div className="col-span-full xl:col-span-1">
        <p className="mb-2 text-sm text-muted-foreground">
          {open ? `${open} of ${countOf(lines.length, 'line')} ${open === 1 ? 'needs' : 'need'} an account` : 'Every line has an account'}
        </p>
        <Progress aria-hidden="true" value={((lines.length - open) / lines.length) * 100} className="h-2 bg-destructive-soft" />
      </div>
    </section>
  )
}
