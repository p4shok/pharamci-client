export const PageHeader = ({ eyebrow, title, description, action }) => (
  <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
    <div>
      {eyebrow ? <div className="mb-1 text-xs font-medium uppercase text-sky-700">{eyebrow}</div> : null}
      <h1 className="text-3xl font-semibold text-slate-950">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm text-slate-500">{description}</p>
    </div>
    {action}
  </div>
);
