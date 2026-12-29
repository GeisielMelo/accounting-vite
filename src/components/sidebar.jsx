import { Link, NavLink, useNavigate } from 'react-router'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { CLIENTS } from '@/data/clients'
import { needsAccount } from '@/lib/accounting'
import { useOffice } from '@/office'

const linkStyle =
  'flex min-h-10 shrink-0 items-center justify-between gap-2 rounded-lg px-2.5 text-[14.5px] font-medium hover:text-sidebar-accent-foreground aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring'

export function Sidebar({ client }) {
  const { linesOf } = useOffice()
  const navigate = useNavigate()
  const open = client ? linesOf(client.id).filter(needsAccount).length : 0

  return (
    <aside className="flex flex-wrap items-center justify-between gap-2.5 bg-sidebar px-4 py-2.5 text-sidebar-foreground md:sticky md:top-0 md:h-dvh md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:gap-5 md:px-3 md:py-4.5">
      <Link
        to="/"
        className="flex items-center gap-2.5 rounded-lg font-semibold text-sidebar-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring md:px-2"
      >
        <img src="/icon.svg" alt="" className="size-6.5 rounded-md ring-1 ring-white/30" />
        Accounting
      </Link>

      <NavLink to="/" end className={linkStyle}>
        All clients
      </NavLink>

      <div className="grid w-full gap-1.5 text-[13px] font-medium">
        <label htmlFor="client">Client</label>
        <NativeSelect
          id="client"
          className="w-full **:data-[slot=native-select-icon]:text-sidebar-accent-foreground [&_select]:h-10 [&_select]:border-transparent [&_select]:bg-sidebar-accent [&_select]:text-sidebar-accent-foreground"
          value={client?.id ?? ''}
          onChange={(event) => navigate(`/${event.target.value}`)}
        >
          {!client && (
            <NativeSelectOption value="" disabled>
              Choose a client
            </NativeSelectOption>
          )}
          {CLIENTS.map(({ id, name }) => (
            <NativeSelectOption key={id} value={id}>
              {name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      {client && (
        <nav aria-label={client.name} className="flex w-full gap-1 md:flex-col">
          <NavLink to={`/${client.id}`} end className={linkStyle}>
            Statement
            {open > 0 && (
              <span className="rounded-md bg-[#c9301f] px-1.5 text-[13px] text-white">
                {open}
                <span className="sr-only"> to review</span>
              </span>
            )}
          </NavLink>
          <NavLink to={`/${client.id}/accounts`} className={linkStyle}>
            Accounts
          </NavLink>
          <NavLink to={`/${client.id}/rules`} className={linkStyle}>
            Rules
          </NavLink>
        </nav>
      )}

      <p className="mt-auto px-2.5 text-[13px] max-md:hidden">All companies and figures are made up. Reloading the page brings them back.</p>
    </aside>
  )
}
