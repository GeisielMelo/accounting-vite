export function PageHeader({ title, description, children }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3.5">
      <div>
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-balance">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      {children && <div className="flex gap-2 max-sm:w-full max-sm:*:flex-1">{children}</div>}
    </header>
  )
}
