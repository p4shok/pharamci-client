export const ORDER_STATE = {
  queued: "queued",
  assembling: "assembling",
  ready: "ready",
  done: "done",
  canceled: "canceled",
  other: "other"
};

export const resolveOrderState = (status) => {
  const id = status?.id;
  const name = status?.name?.toLowerCase() ?? "";

  if (id === 4 || name.includes("ожидает сборки")) return ORDER_STATE.queued;
  if (id === 5 || name.includes("сборке")) return ORDER_STATE.assembling;
  if (id === 6 || name.includes("готов")) return ORDER_STATE.ready;
  if (id === 7 || name.includes("получ")) return ORDER_STATE.done;
  if (id === 8 || name.includes("отмен")) return ORDER_STATE.canceled;

  return ORDER_STATE.other;
};

export const orderStateMeta = {
  [ORDER_STATE.queued]: {
    title: "Новые заказы",
    subtitle: "Нужно взять в работу",
    accent: "bg-sky-500",
    soft: "bg-sky-50 text-sky-700",
    button: "Начать сборку"
  },
  [ORDER_STATE.assembling]: {
    title: "В сборке",
    subtitle: "Требуют завершения",
    accent: "bg-amber-500",
    soft: "bg-amber-50 text-amber-700",
    button: "Отметить готовым"
  },
  [ORDER_STATE.ready]: {
    title: "Готовы к выдаче",
    subtitle: "Можно подтвердить получение",
    accent: "bg-emerald-500",
    soft: "bg-emerald-50 text-emerald-700",
    button: "Подтвердить выдачу"
  }
};
