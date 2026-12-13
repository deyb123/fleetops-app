import { ModulePageName, Row } from '../types';

export function RecordModal({
  page,
  editingRow,
  sampleRow,
  onClose,
  onSave,
}: {
  page: ModulePageName;
  editingRow: Row | null;
  sampleRow: Row;
  onClose: () => void;
  onSave: (updated: Row) => void;
}) {
  const fields = Object.keys(editingRow ?? sampleRow).filter((k) => k !== 'id');

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onMouseDown={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4" onMouseDown={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-slate-900">
          {editingRow ? 'Edit' : 'Add'} {page.slice(0, -1)}
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const updated: Row = { ...(editingRow ?? { id: Date.now() }) };
            fd.forEach((val, key) => {
              updated[key] = String(val);
            });
            onSave(updated);
          }}
          className="space-y-3"
        >
          {fields.map((k) => (
            <label key={k} className="block text-xs font-semibold text-slate-600 capitalize">
              {k}
              <input
                name={k}
                defaultValue={String(editingRow?.[k] ?? '')}
                required
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-900"
              />
            </label>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
