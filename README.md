<p align="center">
  <img alt="" src="public/icon.svg" width="56" />
</p>
<h1 align="center">Accounting</h1>
<p align="center">
  Turn a client's bank statement into journal entries, with rules that fill in the accounts.
</p>
<p align="center">
  <a href="https://geisiel.com"><b>Portfolio</b></a>
</p>

<p align="center">
  <img alt="A bakery's bank statement with nine lines to review, and the debit and credit of the selected one" src="docs/statement.png" width="720" />
</p>

It is made for an accounting office that looks after several companies. You choose the account for a supplier once, save it as a rule, and the other lines from that supplier are filled in for you.

## What you see

| Page | What you do there |
| --- | --- |
| All clients | See who still has lines to review and who is ready to export |
| Statement | Choose the account for each line and see its debit and credit |
| Accounts | Check the totals of each account and its groups |
| Rules | See which texts fill in which account, and remove the ones you no longer want |

You can also import a statement as a CSV file and download the journal as another one. Lines that are already in the statement are skipped.

## Limits

This is an interface with made-up companies and figures. It has no server or sign-in, and your changes are lost when you reload the page.

## Tech stack

- **React** and **Vite**
- **shadcn/ui** with **Tailwind CSS** for the components
- **Vitest** and **Testing Library** for the accounting rules and the screens

## Running it

You need Node.js 24 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. To try an import, open Oakridge Dental Care and use the sample file.

`npm test` runs the tests.

## License

[MIT](LICENSE)
