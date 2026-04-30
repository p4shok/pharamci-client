import { AlertCircle, Building2, RefreshCcw, Truck } from "lucide-react";
import { useWorkspace } from "../hooks/useWorkspace.js";
import { ORDER_STATE, orderStateMeta } from "../lib/domain.js";
import { PageHeader } from "../ui/PageHeader.jsx";
import { DrugstoreSelect } from "../ui/DrugstoreSelect.jsx";
import { EmptyBlock } from "../ui/EmptyBlock.jsx";
import { OrderCard } from "../ui/OrderCard.jsx";
import { StatCard } from "../ui/StatCard.jsx";

export const DashboardPage = () => {
  const workspace = useWorkspace();
  const {
    drugstores,
    groupedOrders,
    selectedDrugstore,
    selectedDrugstoreId,
    drugstoreDetails,
    deliveryList,
    isLoading,
    error,
    orderDetails,
    selectDrugstore,
    reload,
    changeOrderStatus
  } = workspace;

  const queuedCount = groupedOrders[ORDER_STATE.queued].length;
  const assemblingCount = groupedOrders[ORDER_STATE.assembling].length;
  const readyCount = groupedOrders[ORDER_STATE.ready].length;

  return (
    <div>
      <PageHeader
        eyebrow="Операционная панель"
        title="Рабочая смена"
        description="Следите за очередью заказов, состоянием аптеки и последними поставками в одном представлении."
        action={
          <div className="flex flex-col gap-3 sm:flex-row">
            <DrugstoreSelect
              drugstores={drugstores}
              selectedDrugstoreId={selectedDrugstoreId}
              onChange={selectDrugstore}
            />
            <button
              type="button"
              onClick={() => reload(selectedDrugstoreId)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <RefreshCcw className="h-4 w-4" />
              Обновить
            </button>
          </div>
        }
      />

      {error ? (
        <div className="surface mb-5 flex items-start gap-3 border-rose-100 bg-rose-50/80 p-4 text-rose-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>{error}</div>
        </div>
      ) : null}

      <div className="mb-5 grid gap-4 xl:grid-cols-4">
        <StatCard title="Новые заказы" value={queuedCount} description="Ожидают начала сборки" tone="sky" />
        <StatCard title="В сборке" value={assemblingCount} description="На текущем исполнении" tone="amber" />
        <StatCard title="К выдаче" value={readyCount} description="Можно подтвердить получение" tone="emerald" />
        <StatCard
          title="Последние поставки"
          value={deliveryList.length}
          description="Зарегистрированные входящие отгрузки"
          tone="slate"
        />
      </div>

      <div className="mb-5 grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="surface p-5">
          <div className="mb-4 flex items-center gap-3">
            <Building2 className="h-5 w-5 text-sky-600" />
            <div>
              <div className="section-title">{selectedDrugstore ? `Аптека #${selectedDrugstore.id}` : "Аптека не выбрана"}</div>
              <div className="muted">{drugstoreDetails?.address ?? "Адрес появится после загрузки данных."}</div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="text-sm text-slate-500">Телефон</div>
              <div className="mt-2 text-lg font-semibold text-slate-900">{drugstoreDetails?.phone ?? "Нет данных"}</div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="text-sm text-slate-500">Позиций на остатке</div>
              <div className="mt-2 text-lg font-semibold text-slate-900">
                {drugstoreDetails?.storehousePositions?.length ?? 0}
              </div>
            </div>
          </div>
        </div>

        <div className="surface p-5">
          <div className="mb-4 flex items-center gap-3">
            <Truck className="h-5 w-5 text-emerald-600" />
            <div>
              <div className="section-title">Поставки</div>
              <div className="muted">Краткий срез по активной аптеке</div>
            </div>
          </div>

          <div className="space-y-3">
            {deliveryList.slice(0, 4).map((delivery) => (
              <div key={delivery.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="text-sm font-medium text-slate-900">{`Поставка #${delivery.id}`}</div>
                <div className="mt-1 text-sm text-slate-500">
                  {delivery.deliveryDate ? new Date(delivery.deliveryDate).toLocaleString("ru-RU") : "Дата не указана"}
                </div>
              </div>
            ))}

            {deliveryList.length === 0 ? <div className="text-sm text-slate-400">Поставок пока нет.</div> : null}
          </div>
        </div>
      </div>

      {isLoading ? (
        <EmptyBlock title="Загрузка данных" description="Система запрашивает заказы, остатки и поставки." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-3">
          {[ORDER_STATE.queued, ORDER_STATE.assembling, ORDER_STATE.ready].map((state) => (
            <section key={state} className="space-y-4">
              <div className="flex items-center gap-3 px-1">
                <div className={`h-10 w-1.5 rounded-full ${orderStateMeta[state].accent}`} />
                <div>
                  <div className="section-title">{orderStateMeta[state].title}</div>
                  <div className="muted">{orderStateMeta[state].subtitle}</div>
                </div>
              </div>

              {groupedOrders[state].length > 0 ? (
                groupedOrders[state].map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    details={orderDetails[order.id]}
                    state={state}
                    onAction={changeOrderStatus}
                  />
                ))
              ) : (
                <EmptyBlock
                  title="Секция пуста"
                  description="Здесь появятся заказы соответствующего статуса."
                />
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
