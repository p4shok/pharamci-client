import { Bell, Building2, LayoutDashboard, LogOut, PackageCheck, UserRound } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../state/auth.jsx";
import { getInitials } from "../lib/format.js";

const navigation = [
  { to: "/dashboard", label: "Панель", icon: LayoutDashboard },
  { to: "/orders", label: "Заказы", icon: PackageCheck },
  { to: "/deliveries", label: "Поставки", icon: Building2 },
  { to: "/profile", label: "Профиль", icon: UserRound }
];

export const ProtectedLayout = () => {
  const { user, logout } = useAuth();
  const initials = getInitials(user?.name, user?.surname);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.14),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.12),_transparent_22%),linear-gradient(180deg,_#f8fafc_0%,_#eef4ff_100%)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="surface mb-4 flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-lg font-semibold text-white shadow-lg shadow-sky-200">
              Ф
            </div>

            <div>
              <div className="text-2xl font-semibold text-slate-950">Кабинет фармацевта</div>
              <div className="text-sm text-slate-500">Управление заказами, поставками и остатками</div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end lg:self-auto">
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600 sm:flex">
              <Bell className="h-4 w-4" />
              <span className="text-sm">Рабочая смена активна</span>
            </div>

            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-2 py-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-600 text-sm font-semibold text-white">
                {initials}
              </div>

              <div className="pr-2">
                <div className="text-sm font-medium text-slate-900">
                  {[user?.surname, user?.name].filter(Boolean).join(" ")}
                </div>
                <div className="text-xs text-slate-500">{user?.role?.name ?? "Фармацевт"}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid flex-1 gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="surface p-3">
            <nav className="space-y-1">
              {navigation.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-slate-950 text-white shadow-lg shadow-slate-300"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <button
              type="button"
              onClick={logout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 transition hover:border-rose-300 hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              Выйти
            </button>
          </aside>

          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
