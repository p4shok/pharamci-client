export const EmptyBlock = ({ title, description }) => (
  <div className="surface flex min-h-52 flex-col items-center justify-center px-6 py-8 text-center">
    <div className="text-lg font-semibold text-slate-900">{title}</div>
    <div className="mt-2 max-w-md text-sm text-slate-500">{description}</div>
  </div>
);
