import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useAuth } from "../state/auth.jsx";
import { PageHeader } from "../ui/PageHeader.jsx";

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: "",
    surname: "",
    phone: "",
    login: "",
    password: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!user) return;

    setForm({
      name: user.name ?? "",
      surname: user.surname ?? "",
      phone: user.phone ?? "",
      login: user.login ?? "",
      password: ""
    });
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      setStatus("");
      await updateProfile(
        Object.fromEntries(
          Object.entries(form).filter(([, value]) => value !== "")
        )
      );
      setStatus("Профиль обновлен.");
      setForm((previous) => ({ ...previous, password: "" }));
    } catch (requestError) {
      setStatus(requestError.response?.data?.message ?? "Не удалось сохранить изменения.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Личный профиль"
        title="Настройки сотрудника"
        description="Измените базовые данные учетной записи. Пустой пароль не будет отправлен."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <form className="surface p-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Имя" name="name" value={form.name} onChange={handleChange} />
            <Field label="Фамилия" name="surname" value={form.surname} onChange={handleChange} />
            <Field label="Телефон" name="phone" value={form.phone} onChange={handleChange} />
            <Field label="Логин" name="login" value={form.login} onChange={handleChange} />
            <div className="sm:col-span-2">
              <Field
                label="Новый пароль"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
              />
            </div>
          </div>

          {status ? (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {status}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? "Сохранение..." : "Сохранить изменения"}
          </button>
        </form>

        <aside className="surface p-6">
          <div className="text-lg font-semibold text-slate-950">Данные учетной записи</div>
          <div className="mt-5 space-y-4">
            <InfoRow label="Роль" value={user?.role?.name ?? "Не указана"} />
            <InfoRow label="ID" value={user?.id ?? "Не указан"} />
            <InfoRow label="Телефон" value={user?.phone ?? "Не указан"} />
            <InfoRow label="Логин" value={user?.login ?? "Не указан"} />
          </div>
        </aside>
      </div>
    </div>
  );
};

const Field = ({ label, name, value, onChange, type = "text" }) => (
  <label className="block">
    <div className="mb-2 text-sm font-medium text-slate-700">{label}</div>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white"
    />
  </label>
);

const InfoRow = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
    <div className="text-sm text-slate-500">{label}</div>
    <div className="mt-1 font-medium text-slate-900">{value}</div>
  </div>
);
