import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedLayout } from "./ui/ProtectedLayout.jsx";
import { DashboardPage } from "./views/DashboardPage.jsx";
import { OrdersPage } from "./views/OrdersPage.jsx";
import { DeliveriesPage } from "./views/DeliveriesPage.jsx";
import { ProfilePage } from "./views/ProfilePage.jsx";
import { AuthPage } from "./views/AuthPage.jsx";
import { ProtectedRoute } from "./ui/ProtectedRoute.jsx";

export const router = createBrowserRouter([
  {
    path: "/auth",
    element: <AuthPage />
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <ProtectedLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "orders", element: <OrdersPage /> },
      { path: "deliveries", element: <DeliveriesPage /> },
      { path: "profile", element: <ProfilePage /> }
    ]
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />
  }
]);
