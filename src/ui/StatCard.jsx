export const StatCard = ({ title, value, description, tone = "slate" }) => {
  const toneClass = {
    slate: "from-slate-950 to-slate-800 text-white",
    sky: "from-sky-600 to-blue-600 text-white",
    emerald: "from-emerald-500 to-teal-500 text-white",
    amber: "from-amber-500 to-orange-500 text-white"
  }[tone];

  return (
    <div className={`rounded-3xl bg-gradient-to-br ${toneClass} p-5 shadow-[0_22px_48px_-24px_rgba(15,23,42,0.45)]`}>
      <div className="text-sm opacity-85">{title}</div>
      <div className="mt-3 text-4xl font-semibold">{value}</div>
      <div className="mt-3 text-sm opacity-80">{description}</div>
    </div>
  );
};
