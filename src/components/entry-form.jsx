import { useState } from 'react'
import { JournalEntry } from '@/components/journal-entry'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@/components/ui/native-select'
import { ACCOUNT_GROUPS, accountLabel, countMatches, needsAccount, RULE_TEXT_MIN, suggestRuleText } from '@/lib/accounting'
import { countOf, formatMoney } from '@/lib/format'

export function EntryForm({ client, lines, line, autoFocus, onSave }) {
  const [account, setAccount] = useState(line.account ?? '')
  const [makesRule, setMakesRule] = useState(needsAccount(line))
  const [ruleText, setRuleText] = useState(suggestRuleText(line.text))
  const textIsShort = ruleText.trim().length < RULE_TEXT_MIN

  const save = (event) => {
    event.preventDefault()
    onSave({ account, ruleText: makesRule ? ruleText : null })
  }

  return (
    <form onSubmit={save} className="grid gap-4.5">
      <p className="text-3xl leading-none font-semibold tracking-tight">{formatMoney(line.cents)}</p>
      <JournalEntry line={{ ...line, account }} />
      {line.rule && <p className="text-sm text-muted-foreground">Filled in by the rule “{line.rule.text}”.</p>}

      <div className="grid gap-1.5">
        <Label htmlFor="account">{line.cents < 0 ? 'What was it spent on?' : 'Where did it come from?'}</Label>
        <NativeSelect
          id="account"
          required
          autoFocus={autoFocus}
          className="w-full [&_select]:h-10"
          value={account}
          onChange={(event) => setAccount(event.target.value)}
        >
          <NativeSelectOption value="">Choose an account</NativeSelectOption>
          {ACCOUNT_GROUPS.map((group) => (
            <NativeSelectOptGroup key={group.name} label={group.name}>
              {group.accounts.map(({ code }) => (
                <NativeSelectOption key={code} value={code}>
                  {accountLabel(code)}
                </NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          ))}
        </NativeSelect>
      </div>

      <Label className="items-start leading-snug">
        <Checkbox checked={makesRule} onCheckedChange={setMakesRule} />
        Make this a rule for {client.name}
      </Label>

      {makesRule && (
        <div className="grid gap-1.5">
          <Label htmlFor="rule-text">When the description contains</Label>
          <Input
            id="rule-text"
            className="h-10"
            value={ruleText}
            aria-describedby="rule-reach"
            onChange={(event) => setRuleText(event.target.value)}
          />
          <p id="rule-reach" className="text-sm text-muted-foreground">
            {textIsShort
              ? `Use at least ${RULE_TEXT_MIN} characters.`
              : `Matches ${countOf(countMatches(lines, ruleText.trim()), 'line')} in this statement.`}
          </p>
        </div>
      )}

      <Button type="submit" className="h-10" disabled={!account || (makesRule && textIsShort)}>
        Save
      </Button>
    </form>
  )
}
