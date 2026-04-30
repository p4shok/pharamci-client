export const DrugstoreSelect = ({ drugstores, selectedDrugstoreId, onChange }) => (
  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
    <span className="text-slate-500">Аптека</span>
    <select
      value={selectedDrugstoreId}
      onChange={(event) => onChange(event.target.value)}
      className="min-w-0 flex-1 bg-transparent font-medium text-slate-900 outline-none"
    >
      {drugstores.map((drugstore) => (
        <option key={drugstore.id} value={drugstore.id}>
          {`Аптека #${drugstore.id}`}
        </option>
      ))}
    </select>
  </label>
);
