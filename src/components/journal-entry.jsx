import { accountLabel, entryOf } from '@/lib/accounting'
import { formatMoney } from '@/lib/format'

const amount = 'w-21 py-2 pl-1.5 text-right align-baseline font-normal'

function Account({ code }) {
  return code ? accountLabel(code) : <span className="font-medium text-destructive">Account to choose</span>
}

export function JournalEntry({ line }) {
  const { debit, credit, cents } = entryOf(line)

  return (
    <table className="w-full border-y-4 border-double border-destructive text-sm">
      <thead className="text-[13px] text-muted-foreground">
        <tr>
          <th className="py-1.5 text-left font-normal">Journal entry</th>
          <th className={amount}>Debit</th>
          <th className={amount}>Credit</th>
        </tr>
      </thead>
      <tbody className="*:border-t">
        <tr>
          <td className="py-2">
            <Account code={debit} />
          </td>
          <td className={amount}>{formatMoney(cents)}</td>
          <td />
        </tr>
        <tr>
          <td className="py-2 pl-6.5">
            <Account code={credit} />
          </td>
          <td />
          <td className={amount}>{formatMoney(cents)}</td>
        </tr>
      </tbody>
    </table>
  )
}
