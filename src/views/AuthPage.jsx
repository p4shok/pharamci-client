import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { ShieldCheck, Stethoscope, Warehouse } from "lucide-react";
import { useAuth } from "../state/auth.jsx";

const initialForms = {
  login: { login: "", password: "" },
  register: { name: "", surname: "", phone: "", login: "", password: "" }
};

export const AuthPage = () => {
  const { authenticate, isAuthenticated } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForms);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentFields = useMemo(() => form[mode], [form, mode]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [mode]: {
        ...previous[mode],
        [name]: value
      }
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      setError("");
      await authenticate(mode, currentFields);
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Не удалось выполнить запрос.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[linear-gradient(135deg,_#e0f2fe_0%,_#f8fafc_36%,_#eef2ff_100%)] lg:grid-cols-[minmax(0,1fr)_540px]">
      <section className="hidden flex-col justify-between overflow-hidden px-10 py-12 lg:flex">
        <div className="max-w-xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/75 px-4 py-2 text-sm font-medium text-sky-700 backdrop-blur">
            <ShieldCheck className="h-4 w-4" />
            Внутренний интерфейс аптеки
          </div>
          <h1 className="text-5xl font-semibold leading-tight text-slate-950">
            Контроль заказов и поставок в одном рабочем окне.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
            Интерфейс собран под сменную работу фармацевта: быстрое принятие заказов, просмотр остатков и подтверждение поставок без лишних переходов.
          </p>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          {[
            ["Новые заказы", "Сразу видно, какие заказы ждут сборки.", Stethoscope],
            ["Готовность к выдаче", "Статусы вынесены в отдельные рабочие секции.", ShieldCheck],
            ["Остатки и поставки", "Одна точка управления складом аптеки.", Warehouse]
          ].map(([title, description, Icon]) => (
            <div key={title} className="surface p-5">
              <div className="mb-4 inline-flex rounded-2xl bg-slate-950 p-3 text-white">
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-lg font-semibold text-slate-900">{title}</div>
              <div className="mt-2 text-sm leading-6 text-slate-500">{description}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-8 sm:px-8">
        <div className="surface w-full max-w-md p-6 sm:p-8">
          <div className="mb-6">
            <div className="text-2xl font-semibold text-slate-950">Панель входа</div>
            <div className="mt-2 text-sm text-slate-500">
              Войдите под своей учетной записью или зарегистрируйте нового фармацевта.
            </div>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`rounded-[14px] px-4 py-2 text-sm font-medium transition ${
                mode === "login" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"
              }`}
            >
              Вход
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`rounded-[14px] px-4 py-2 text-sm font-medium transition ${
                mode === "register" ? "bg-white text-slate-950 shadow-sm" : "text-slate-500"
              }`}
            >
              Регистрация
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {mode === "register" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Имя" name="name" value={currentFields.name} onChange={handleChange} />
                <Field label="Фамилия" name="surname" value={currentFields.surname} onChange={handleChange} />
              </div>
            ) : null}

            {mode === "register" ? (
              <Field
                label="Телефон"
                name="phone"
                value={currentFields.phone}
                onChange={handleChange}
                placeholder="+79991234567"
              />
            ) : null}

            <Field label="Логин" name="login" value={currentFields.login} onChange={handleChange} />
            <Field
              label="Пароль"
              name="password"
              type="password"
              value={currentFields.password}
              onChange={handleChange}
            />

            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? "Отправка..." : mode === "login" ? "Войти" : "Создать профиль"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

const Field = ({ label, name, value, onChange, type = "text", placeholder = "" }) => (
  <label className="block">
    <div className="mb-2 text-sm font-medium text-slate-700">{label}</div>
    <input
      required
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white"
    />
  </label>
);
