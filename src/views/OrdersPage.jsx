import { ChevronRight, History, RefreshCcw, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { useWorkspace } from "../hooks/useWorkspace.js";
import { formatDateTime } from "../lib/format.js";
import { resolveOrderState, ORDER_STATE } from "../lib/domain.js";
import { DrugstoreSelect } from "../ui/DrugstoreSelect.jsx";
import { EmptyBlock } from "../ui/EmptyBlock.jsx";
import { PageHeader } from "../ui/PageHeader.jsx";

export const OrdersPage = () => {
  const workspace = useWorkspace();
  const {
    drugstores,
    selectedDrugstoreId,
    selectDrugstore,
    reload,
    orders,
    orderDetails,
    isLoading,
    changeOrderStatus
  } = workspace;
  const [selectedOrderId, setSelectedOrderId] = useState("");

  const selectedOrder = useMemo(
    () => orders.find((item) => String(item.id) === String(selectedOrderId)) ?? orders[0] ?? null,
    [orders, selectedOrderId]
  );

  const details = selectedOrder ? orderDetails[selectedOrder.id] : null;
  const state = selectedOrder ? resolveOrderState(selectedOrder.currentOrderStatus) : null;

  const canAdvance =
    state === ORDER_STATE.queued || state === ORDER_STATE.assembling || state === ORDER_STATE.ready;

  return (
    <div>
      <PageHeader
        eyebrow="Заказы"
        title="Лента заказов"
        description="Список всех заказов по выбранной аптеке с историей статусов и быстрым переводом по этапам."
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
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm"
            >
              <RefreshCcw className="h-4 w-4" />
              Обновить
            </button>
          </div>
        }
      />

      {isLoading ? (
        <EmptyBlock title="Загрузка заказов" description="Сервис получает список и детали заказов." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
          <div className="surface overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <div className="section-title">Список заказов</div>
              <div className="muted">Всего найдено: {orders.length}</div>
            </div>

            <div className="max-h-[72vh] space-y-2 overflow-auto p-3">
              {orders.length > 0 ? (
                orders.map((order) => {
                  const active = selectedOrder?.id === order.id;

                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setSelectedOrderId(String(order.id))}
                      className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
                        active
                          ? "border-slate-950 bg-slate-950 text-white shadow-lg shadow-slate-300"
                          : "border-slate-100 bg-slate-50 text-slate-900 hover:border-slate-200 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-base font-semibold">{`Заказ #${order.id}`}</div>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                      <div className={`mt-2 text-sm ${active ? "text-slate-300" : "text-slate-500"}`}>
                        {formatDateTime(order.orderDate)}
                      </div>
                      <div className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        active ? "bg-white/12 text-white" : "bg-slate-200 text-slate-700"
                      }`}>
                        {order.currentOrderStatus?.name ?? "Без статуса"}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-2">
                  <EmptyBlock title="Заказов нет" description="Для выбранной аптеки заказы пока не поступили." />
                </div>
              )}
            </div>
          </div>

          <div className="surface p-6">
            {selectedOrder ? (
              <div>
                <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-2xl font-semibold text-slate-950">
                      <ShoppingBag className="h-5 w-5 text-slate-400" />
                      {`Заказ #${selectedOrder.id}`}
                    </div>
                    <div className="mt-3 text-sm text-slate-500">{formatDateTime(selectedOrder.orderDate)}</div>
                  </div>

                  {canAdvance ? (
                    <button
                      type="button"
                      onClick={() => changeOrderStatus(selectedOrder.id, state)}
                      className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
                    >
                      {state === ORDER_STATE.queued
                        ? "Начать сборку"
                        : state === ORDER_STATE.assembling
                          ? "Отметить готовым"
                          : "Подтвердить выдачу"}
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
                  <section className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                    <div className="section-title">Позиции заказа</div>
                    <div className="mt-4 space-y-3">
                      {(details?.positions ?? []).map((position) => (
                        <div
                          key={position.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-white bg-white px-4 py-3"
                        >
                          <div>
                            <div className="font-medium text-slate-900">
                              {position.medicine?.name ?? `Позиция #${position.id}`}
                            </div>
                            <div className="mt-1 text-sm text-slate-500">
                              {position.medicine?.price ? `Цена: ${position.medicine.price} ₽` : "Цена не передана"}
                            </div>
                          </div>
                          <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                            {`${position.amount} шт.`}
                          </div>
                        </div>
                      ))}

                      {(details?.positions ?? []).length === 0 ? (
                        <div className="text-sm text-slate-400">Список позиций пуст или еще не загружен.</div>
                      ) : null}
                    </div>
                  </section>

                  <section className="rounded-3xl border border-slate-100 bg-white p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <History className="h-4 w-4 text-sky-600" />
                      <div className="section-title">История статусов</div>
                    </div>

                    <div className="space-y-3">
                      {(details?.orderHistory ?? []).map((history) => (
                        <div key={history.id} className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
                          <div className="font-medium text-slate-900">{history.orderStatus?.name ?? "Без названия"}</div>
                          <div className="mt-1 text-sm text-slate-500">{formatDateTime(history.orderStatusDate)}</div>
                        </div>
                      ))}

                      {(details?.orderHistory ?? []).length === 0 ? (
                        <div className="text-sm text-slate-400">История статусов не получена.</div>
                      ) : null}
                    </div>
                  </section>
                </div>
              </div>
            ) : (
              <EmptyBlock title="Заказ не выбран" description="Выберите заказ слева, чтобы открыть детали." />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
