import { Boxes, CheckCheck, RefreshCcw, Truck } from "lucide-react";
import { useMemo } from "react";
import { useWorkspace } from "../hooks/useWorkspace.js";
import { formatDateTime } from "../lib/format.js";
import { DrugstoreSelect } from "../ui/DrugstoreSelect.jsx";
import { EmptyBlock } from "../ui/EmptyBlock.jsx";
import { PageHeader } from "../ui/PageHeader.jsx";

export const DeliveriesPage = () => {
  const workspace = useWorkspace();
  const {
    drugstores,
    selectedDrugstoreId,
    selectDrugstore,
    reload,
    deliveryList,
    deliveryDetails,
    drugstoreDetails,
    confirmDelivery,
    isLoading
  } = workspace;

  const stockSummary = useMemo(() => {
    const positions = drugstoreDetails?.storehousePositions ?? [];
    const totalAmount = positions.reduce((sum, item) => sum + (item.remaining ?? 0), 0);
    return { positionsCount: positions.length, totalAmount };
  }, [drugstoreDetails]);

  return (
    <div>
      <PageHeader
        eyebrow="Поставки и остатки"
        title="Склад аптеки"
        description="Просматривайте текущие остатки и подтверждайте поставки по выбранной аптеке."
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
        <EmptyBlock title="Загрузка склада" description="Система получает поставки и остатки по аптеке." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
          <section className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <SummaryCard icon={Boxes} title="Позиции на остатке" value={stockSummary.positionsCount} />
              <SummaryCard icon={Truck} title="Всего поставок" value={deliveryList.length} />
              <SummaryCard icon={CheckCheck} title="Суммарный остаток" value={stockSummary.totalAmount} />
            </div>

            <div className="surface p-5">
              <div className="mb-4 section-title">Остатки по аптеке</div>
              <div className="space-y-3">
                {(drugstoreDetails?.storehousePositions ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="font-medium text-slate-900">{item.medicine?.name ?? `Позиция #${item.id}`}</div>
                      <div className="mt-1 text-sm text-slate-500">
                        {item.medicine?.price ? `Цена: ${item.medicine.price} ₽` : "Цена не передана"}
                      </div>
                    </div>
                    <div className="rounded-full bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                      {`Остаток: ${item.remaining}`}
                    </div>
                  </div>
                ))}

                {(drugstoreDetails?.storehousePositions ?? []).length === 0 ? (
                  <div className="text-sm text-slate-400">Остатки по аптеке пока не найдены.</div>
                ) : null}
              </div>
            </div>
          </section>

          <aside className="surface p-5">
            <div className="mb-4 section-title">Входящие поставки</div>
            <div className="space-y-4">
              {deliveryList.length > 0 ? (
                deliveryList.map((delivery) => {
                  const detail = deliveryDetails[delivery.id];

                  return (
                    <div key={delivery.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-slate-900">{`Поставка #${delivery.id}`}</div>
                          <div className="mt-1 text-sm text-slate-500">{formatDateTime(delivery.deliveryDate)}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => confirmDelivery(delivery.id)}
                          className="rounded-xl bg-emerald-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
                        >
                          Подтвердить
                        </button>
                      </div>

                      <div className="mt-4 space-y-2">
                        {(detail?.positions ?? []).slice(0, 4).map((position) => (
                          <div key={position.id} className="rounded-2xl border border-white bg-white px-3 py-3 text-sm">
                            <div className="font-medium text-slate-900">
                              {position.medicine?.name ?? `Позиция #${position.id}`}
                            </div>
                            <div className="mt-1 text-slate-500">{`Количество: ${position.amount}`}</div>
                          </div>
                        ))}

                        {(detail?.positions ?? []).length === 0 ? (
                          <div className="text-sm text-slate-400">Состав поставки не загружен.</div>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              ) : (
                <EmptyBlock title="Поставок нет" description="На текущий момент сервис не вернул поставки для этой аптеки." />
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ icon: Icon, title, value }) => (
  <div className="surface p-5">
    <div className="mb-4 inline-flex rounded-2xl bg-slate-950 p-3 text-white">
      <Icon className="h-5 w-5" />
    </div>
    <div className="text-sm text-slate-500">{title}</div>
    <div className="mt-2 text-3xl font-semibold text-slate-950">{value}</div>
  </div>
);
