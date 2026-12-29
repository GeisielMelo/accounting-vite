import { Navigate, Outlet, Route, Routes, useOutletContext, useParams } from 'react-router'
import { Sidebar } from '@/components/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { CLIENTS } from '@/data/clients'
import { OfficeProvider } from '@/office'
import { Accounts } from '@/pages/accounts'
import { Clients } from '@/pages/clients'
import { Rules } from '@/pages/rules'
import { Statement } from '@/pages/statement'

function Layout() {
  const { clientId } = useParams()
  const client = CLIENTS.find(({ id }) => id === clientId)

  return (
    <div className="grid min-h-full grid-rows-[auto_1fr] md:grid-cols-[236px_minmax(0,1fr)] md:grid-rows-1">
      <Sidebar client={client} />
      <main className="w-full max-w-[1360px] px-4 pt-6 pb-12 lg:px-9">
        <Outlet context={client} />
      </main>
    </div>
  )
}

function ClientPage({ page: Page }) {
  const client = useOutletContext()
  return client ? <Page key={client.id} client={client} /> : <Navigate to="/" replace />
}

export function App() {
  return (
    <OfficeProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Clients />} />
          <Route path=":clientId" element={<ClientPage page={Statement} />} />
          <Route path=":clientId/accounts" element={<ClientPage page={Accounts} />} />
          <Route path=":clientId/rules" element={<ClientPage page={Rules} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster position="bottom-center" />
    </OfficeProvider>
  )
}
