import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api.js";
import { ORDER_STATE, resolveOrderState } from "../lib/domain.js";

export const useWorkspace = () => {
  const [drugstores, setDrugstores] = useState([]);
  const [selectedDrugstoreId, setSelectedDrugstoreId] = useState("");
  const [orders, setOrders] = useState([]);
  const [orderDetails, setOrderDetails] = useState({});
  const [deliveryList, setDeliveryList] = useState([]);
  const [deliveryDetails, setDeliveryDetails] = useState({});
  const [drugstoreDetails, setDrugstoreDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedDrugstore = useMemo(
    () => drugstores.find((item) => String(item.id) === String(selectedDrugstoreId)) ?? null,
    [drugstores, selectedDrugstoreId]
  );

  const fetchDrugstores = async () => {
    const { data } = await api.get("/drugstore");
    setDrugstores(data);

    if (!selectedDrugstoreId && data.length > 0) {
      setSelectedDrugstoreId(String(data[0].id));
    }

    return data;
  };

  const fetchOrders = async (drugstoreId) => {
    if (!drugstoreId) return [];

    const { data } = await api.get(`/order/by-drugstore/${drugstoreId}`);
    setOrders(data);
    return data;
  };

  const fetchOrderDetails = async (items) => {
    const detailPairs = await Promise.all(
      items.map(async (item) => {
        const { data } = await api.get(`/order/details/${item.id}`);
        return [item.id, data];
      })
    );

    setOrderDetails(Object.fromEntries(detailPairs));
  };

  const fetchStorehouse = async (drugstoreId) => {
    if (!drugstoreId) return null;

    const { data } = await api.get(`/drugstore/${drugstoreId}`);
    setDrugstoreDetails(data);
    return data;
  };

  const fetchDeliveries = async (drugstoreId) => {
    if (!drugstoreId) return [];

    const { data } = await api.get(`/drugstore/deliveries/${drugstoreId}`);
    setDeliveryList(data);

    const detailPairs = await Promise.all(
      data.slice(0, 8).map(async (item) => {
        const detail = await api.get(`/drugstore/deliverydetails/${item.id}`);
        return [item.id, detail.data];
      })
    );

    setDeliveryDetails(Object.fromEntries(detailPairs));
    return data;
  };

  const loadWorkspace = async (drugstoreId = selectedDrugstoreId) => {
    setIsLoading(true);

    try {
      setError("");

      const stores = drugstores.length > 0 ? drugstores : await fetchDrugstores();
      const targetId = drugstoreId || stores[0]?.id;

      if (!targetId) {
        setOrders([]);
        setDrugstoreDetails(null);
        setDeliveryList([]);
        setDeliveryDetails({});
        return;
      }

      setSelectedDrugstoreId(String(targetId));

      const [nextOrders] = await Promise.all([
        fetchOrders(targetId),
        fetchStorehouse(targetId),
        fetchDeliveries(targetId)
      ]);

      await fetchOrderDetails(nextOrders.slice(0, 12));
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Не удалось загрузить рабочие данные.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, []);

  const selectDrugstore = async (value) => {
    await loadWorkspace(value);
  };

  const changeOrderStatus = async (orderId, state) => {
    const endpoint =
      state === ORDER_STATE.queued
        ? `/order/startassemble/${orderId}`
        : state === ORDER_STATE.assembling
          ? `/order/ready/${orderId}`
          : `/order/confirmreceived/${orderId}`;

    await api.put(endpoint);
    await loadWorkspace(selectedDrugstoreId);
  };

  const confirmDelivery = async (deliveryToDrugstoreId) => {
    await api.post("/drugstore/registerdelivery", {
      drugstoreId: Number(selectedDrugstoreId),
      deliveryToDrugstoreId: Number(deliveryToDrugstoreId)
    });

    await loadWorkspace(selectedDrugstoreId);
  };

  const groupedOrders = useMemo(() => {
    return orders.reduce(
      (accumulator, order) => {
        const state = resolveOrderState(order.currentOrderStatus);

        if (state in accumulator) {
          accumulator[state].push(order);
        }

        return accumulator;
      },
      {
        [ORDER_STATE.queued]: [],
        [ORDER_STATE.assembling]: [],
        [ORDER_STATE.ready]: []
      }
    );
  }, [orders]);

  return {
    drugstores,
    selectedDrugstoreId,
    selectedDrugstore,
    orders,
    groupedOrders,
    orderDetails,
    deliveryList,
    deliveryDetails,
    drugstoreDetails,
    isLoading,
    error,
    selectDrugstore,
    reload: loadWorkspace,
    changeOrderStatus,
    confirmDelivery
  };
};
