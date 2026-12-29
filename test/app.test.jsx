import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '@/App'

const open = (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

const rowsOf = (region) => within(region).queryAllByRole('row').slice(1)
const lines = () => screen.getByRole('region', { name: 'Statement lines' })
const entry = () => screen.getByRole('complementary', { name: 'Entry' })
const choose = (user, name) => user.selectOptions(screen.getByLabelText(/spent on|come from/), name)

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

describe('reviewing a statement', () => {
  it('fills in every line of a supplier with one rule, and undoes it', async () => {
    const user = open('/1048')
    expect(rowsOf(lines())).toHaveLength(9)
    expect(within(entry()).getByRole('heading')).toHaveTextContent('DAIRY LANE SUPPLY')
    expect(screen.getByText('Matches 4 lines in this statement.')).toBeVisible()

    await choose(user, '5.1.1 Materials')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Rule saved. It filled in 4 lines.')).toBeVisible()
    expect(rowsOf(lines())).toHaveLength(5)
    expect(within(entry()).getByRole('heading')).toHaveTextContent('OVEN SERVICE')

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(rowsOf(lines())).toHaveLength(9)
  })

  it('sets one line only when no rule is wanted', async () => {
    const user = open('/1048')
    await choose(user, '5.1.1 Materials')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(rowsOf(lines())).toHaveLength(8)
  })

  it('does not save without an account or with a very short rule', async () => {
    const user = open('/1048')
    const save = screen.getByRole('button', { name: 'Save' })
    expect(save).toBeDisabled()
    await choose(user, '5.1.1 Materials')
    expect(save).toBeEnabled()
    await user.clear(screen.getByLabelText('When the description contains'))
    expect(save).toBeDisabled()
  })

  it('finds a line by its amount', async () => {
    const user = open('/1048')
    await user.click(screen.getByRole('radio', { name: 'All 23' }))
    await user.type(screen.getByRole('searchbox'), '2,400.00')
    expect(rowsOf(lines())).toHaveLength(1)
    expect(lines()).toHaveTextContent('RENT 14 MILL LANE')
  })
})

describe('importing a statement', () => {
  const importSample = async (user) => {
    await user.click(screen.getByRole('button', { name: 'Import statement' }))
    await user.click(screen.getByRole('button', { name: 'Use a sample file' }))
  }

  it('adds the lines once', async () => {
    const user = open('/1080')
    await importSample(user)
    await user.click(screen.getByRole('button', { name: 'Import 8 lines' }))
    expect(screen.getByText('3 of 8 lines need an account')).toBeVisible()

    await importSample(user)
    expect(screen.getByText('Every line in this file is already in the statement.')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Import 0 lines' })).toBeDisabled()
  })

  it('says which row of the file is wrong', async () => {
    const user = open('/1080')
    await user.click(screen.getByRole('button', { name: 'Import statement' }))
    await user.upload(screen.getByLabelText('Bank file'), new File(['date,description,amount\n2026-11-05,A,abc'], 'bank.csv', { type: 'text/csv' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Row 2')
  })
})

describe('moving around', () => {
  it('goes back to the clients when the address has an unknown one', () => {
    open('/9999/rules')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('12 lines to review')
  })

  it('sends the lines back to review when their rule is removed', async () => {
    const user = open('/1048/rules')
    await user.click(screen.getByRole('button', { name: 'Remove the rule CARD SETTLEMENT' }))
    await user.click(screen.getByRole('link', { name: /Statement/ }))
    expect(rowsOf(lines())).toHaveLength(15)
  })
})
