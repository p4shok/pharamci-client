import { Clock3, Package, Pill, UserRound } from "lucide-react";
import { formatDateTime } from "../lib/format.js";
import { orderStateMeta } from "../lib/domain.js";

export const OrderCard = ({ order, details, state, onAction }) => {
  const meta = orderStateMeta[state];
  const positions = details?.positions ?? [];
  const currentStatus = order.currentOrderStatus?.name ?? "Статус неизвестен";

  return (
    <article className="surface flex h-full flex-col p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xl font-semibold text-slate-950">
            <UserRound className="h-5 w-5 text-slate-400" />
            {`Заказ #${order.id}`}
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <Clock3 className="h-4 w-4" />
            {formatDateTime(order.orderDate)}
          </div>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${meta.soft}`}>{currentStatus}</span>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-700">
          <Package className="h-4 w-4 text-slate-400" />
          Состав заказа
        </div>

        {positions.length > 0 ? (
          <ul className="space-y-2 text-sm text-slate-600">
            {positions.map((position) => (
              <li key={position.id} className="flex items-start gap-2">
                <Pill className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                <span>
                  {position.medicine?.name ?? `Позиция #${position.id}`}
                  <span className="text-slate-400">{` x ${position.amount}`}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-sm text-slate-400">Состав заказа загрузится после запроса деталей.</div>
        )}
      </div>

      <div className="mt-4 text-sm text-slate-500">
        {details?.price ? `Сумма заказа: ${details.price} ₽` : "Цена не передана сервисом."}
      </div>

      <button
        type="button"
        onClick={() => onAction(order.id, state)}
        className="mt-5 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
      >
        {meta.button}
      </button>
    </article>
  );
};
