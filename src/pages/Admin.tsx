import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { CalendarDays, LayoutDashboard, LogOut, RefreshCw, Wallet } from "lucide-react";
import { toast } from "sonner";
import { adminApi, type AdminUser, type Appointment, type LedgerEntry } from "../lib/admin-api.ts";
import CustomCursor from "./_components/CustomCursor.tsx";

type DashboardState = {
  user: AdminUser | null;
  appointments: Appointment[];
  ledger: LedgerEntry[];
};

type LoginForm = {
  email: string;
  password: string;
};

type LedgerForm = {
  appointmentId: string;
  customerName: string;
  service: string;
  workDate: string;
  amount: string;
  status: string;
  notes: string;
};

type AppointmentDrafts = Record<
  string,
  {
    adminMessage: string;
    proposedDate: string;
    proposedTime: string;
  }
>;

type AdminView = "appointments" | "ledger";

const initialLogin: LoginForm = {
  email: "",
  password: "",
};

const initialLedger: LedgerForm = {
  appointmentId: "",
  customerName: "",
  service: "",
  workDate: "",
  amount: "",
  status: "scheduled",
  notes: "",
};

function formatDate(value: string) {
  if (!value) return "Not set";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString();
}

function statusTone(status: Appointment["status"] | string) {
  switch (status) {
    case "confirmed":
    case "completed":
      return "bg-emerald-500/10 text-emerald-300 border-emerald-500/30";
    case "proposed":
    case "scheduled":
      return "bg-amber-500/10 text-amber-200 border-amber-500/30";
    case "in-progress":
      return "bg-sky-500/10 text-sky-300 border-sky-500/30";
    default:
      return "bg-white/5 text-zinc-300 border-white/10";
  }
}

export default function Admin() {
  const [view, setView] = useState<AdminView>("appointments");
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [dashboard, setDashboard] = useState<DashboardState>({
    user: null,
    appointments: [],
    ledger: [],
  });
  const [ledgerForm, setLedgerForm] = useState(initialLedger);
  const [drafts, setDrafts] = useState<AppointmentDrafts>({});
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [ledgerSaving, setLedgerSaving] = useState(false);

  const pendingCount = useMemo(
    () => dashboard.appointments.filter((appointment) => appointment.status === "pending").length,
    [dashboard.appointments],
  );

  const confirmedCount = useMemo(
    () => dashboard.appointments.filter((appointment) => appointment.status === "confirmed").length,
    [dashboard.appointments],
  );

  const completedLedgerCount = useMemo(
    () => dashboard.ledger.filter((entry) => entry.status === "completed").length,
    [dashboard.ledger],
  );

  const seedDrafts = (appointments: Appointment[]) => {
    setDrafts((current) => {
      const next = { ...current };
      appointments.forEach((appointment) => {
        next[appointment.id] ||= {
          adminMessage: appointment.admin_message || "",
          proposedDate: appointment.proposed_date || "",
          proposedTime: appointment.proposed_time || "",
        };
      });
      return next;
    });
  };

  const loadDashboard = async () => {
    setDashboardLoading(true);
    try {
      const data = await adminApi.dashboard();
      setDashboard({
        user: data.user,
        appointments: data.appointments,
        ledger: data.ledger,
      });
      seedDrafts(data.appointments);
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      const token = adminApi.getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const [{ user }, dashboardData] = await Promise.all([
          adminApi.me(),
          adminApi.dashboard(),
        ]);

        setDashboard({
          user,
          appointments: dashboardData.appointments,
          ledger: dashboardData.ledger,
        });
        seedDrafts(dashboardData.appointments);
      } catch (error) {
        adminApi.clearToken();
        const message = error instanceof Error ? error.message : "Session expired.";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthLoading(true);

    try {
      const result = await adminApi.login(loginForm.email, loginForm.password);
      adminApi.setToken(result.token);
      setLoginForm(initialLogin);
      await loadDashboard();
      setDashboard((current) => ({ ...current, user: result.user }));
      toast.success("Admin session started.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed.";
      toast.error(message);
    } finally {
      setAuthLoading(false);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminApi.logout().catch(() => null);
    } finally {
      adminApi.clearToken();
      setDashboard({
        user: null,
        appointments: [],
        ledger: [],
      });
      toast.success("Logged out.");
    }
  };

  const updateDraft = (
    appointmentId: string,
    field: keyof AppointmentDrafts[string],
    value: string,
  ) => {
    setDrafts((current) => ({
      ...current,
      [appointmentId]: {
        adminMessage: current[appointmentId]?.adminMessage || "",
        proposedDate: current[appointmentId]?.proposedDate || "",
        proposedTime: current[appointmentId]?.proposedTime || "",
        [field]: value,
      },
    }));
  };

  const handleAppointmentAction = async (
    appointment: Appointment,
    action: "confirmed" | "proposed",
  ) => {
    const draft = drafts[appointment.id] || {
      adminMessage: "",
      proposedDate: "",
      proposedTime: "",
    };

    if (action === "proposed" && (!draft.proposedDate || !draft.proposedTime)) {
      toast.error("Alternative date and time are required.");
      return;
    }

    setActioningId(appointment.id);

    try {
      const result = await adminApi.updateAppointment({
        appointmentId: appointment.id,
        action,
        adminMessage: draft.adminMessage,
        proposedDate: draft.proposedDate,
        proposedTime: draft.proposedTime,
      });
      await loadDashboard();
      if (result.emailSent === false) {
        toast.warning(result.warning || "Appointment updated, but email failed.");
      } else {
        toast.success(
          action === "confirmed"
            ? "Appointment confirmed and email sent."
            : "Alternative slot emailed to customer.",
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Update failed.";
      toast.error(message);
    } finally {
      setActioningId(null);
    }
  };

  const handleLedgerCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLedgerSaving(true);

    try {
      await adminApi.createLedgerEntry({
        appointmentId: ledgerForm.appointmentId || null,
        customerName: ledgerForm.customerName,
        service: ledgerForm.service,
        workDate: ledgerForm.workDate,
        amount: ledgerForm.amount,
        status: ledgerForm.status,
        notes: ledgerForm.notes,
      });
      setLedgerForm(initialLedger);
      await loadDashboard();
      toast.success("Ledger entry added.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create ledger entry.";
      toast.error(message);
    } finally {
      setLedgerSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <CustomCursor />
        <div className="admin-shell flex min-h-screen items-center justify-center px-6 text-zinc-300">
          Loading admin workspace...
        </div>
      </>
    );
  }

  if (!dashboard.user) {
    return (
      <>
        <CustomCursor />
        <div className="admin-shell flex min-h-screen items-center justify-center px-5 py-10">
          <div className="w-full max-w-md rounded-[32px] border border-white/10 bg-black/45 p-8 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl md:p-10">
            <div className="mb-8 flex flex-col items-center text-center">
              <img src="/logo.png" alt="Wet &amp; Vac" className="mb-5 h-20 w-auto object-contain" />
              <p className="text-[11px] uppercase tracking-[0.3em] text-[#00AAFF]">Admin Login</p>
              <h1 className="bebas mt-3 text-[48px] leading-none text-white">Dashboard Access</h1>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="float-group">
                <input
                  className="booking-input"
                  type="email"
                  placeholder=" "
                  value={loginForm.email}
                  onChange={(event) =>
                    setLoginForm((current) => ({ ...current, email: event.target.value }))
                  }
                  required
                />
                <label>Admin Email</label>
              </div>
              <div className="float-group">
                <input
                  className="booking-input"
                  type="password"
                  placeholder=" "
                  value={loginForm.password}
                  onChange={(event) =>
                    setLoginForm((current) => ({ ...current, password: event.target.value }))
                  }
                  required
                />
                <label>Password</label>
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-full border border-[#00E5FF] bg-[#00AAFF] px-5 py-4 font-serif text-[22px] tracking-[0.16em] text-black transition hover:bg-[#00E5FF] disabled:opacity-60"
              >
                {authLoading ? "SIGNING IN..." : "LOGIN"}
              </button>
            </form>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <CustomCursor />
      <div className="admin-shell min-h-screen p-3 md:p-5">
        <div className="mx-auto flex min-h-[calc(100vh-24px)] max-w-7xl flex-col overflow-hidden rounded-[34px] border border-white/10 bg-black/35 shadow-[0_40px_120px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:min-h-[calc(100vh-40px)] lg:flex-row">
          <aside className="border-b border-white/10 bg-[#0d0d0d]/95 lg:w-[280px] lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-4 border-b border-white/10 px-5 py-5">
              <img src="/logo.png" alt="Wet &amp; Vac" className="h-12 w-auto object-contain" />
              <div>
                <div className="bebas text-[26px] leading-none text-white">WET &amp; VAC</div>
                <div className="text-[11px] uppercase tracking-[0.24em] text-zinc-500">Admin Panel</div>
              </div>
            </div>

            <div className="p-4">
              <div className="mb-6 rounded-[24px] border border-white/8 bg-white/[0.03] p-4">
                <div className="text-sm text-white">{dashboard.user.displayName}</div>
                <div className="mt-1 text-xs uppercase tracking-[0.2em] text-zinc-500">
                  {dashboard.user.email}
                </div>
              </div>

              <nav className="space-y-2">
                <button
                  onClick={() => setView("appointments")}
                  className={`flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left transition ${
                    view === "appointments"
                      ? "border border-[#00AAFF]/25 bg-[#00AAFF]/12 text-white"
                      : "border border-transparent bg-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.03] hover:text-white"
                  }`}
                >
                  <CalendarDays size={18} />
                  <div>
                    <div className="text-sm font-medium">Appointments</div>
                    <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">
                      Review and respond
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setView("ledger")}
                  className={`flex w-full items-center gap-3 rounded-[20px] px-4 py-3 text-left transition ${
                    view === "ledger"
                      ? "border border-[#00AAFF]/25 bg-[#00AAFF]/12 text-white"
                      : "border border-transparent bg-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.03] hover:text-white"
                  }`}
                >
                  <Wallet size={18} />
                  <div>
                    <div className="text-sm font-medium">Ledger</div>
                    <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">
                      Jobs and revenue
                    </div>
                  </div>
                </button>
              </nav>
            </div>
          </aside>

          <main className="flex-1 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
            <header className="border-b border-white/10 px-5 py-5 md:px-7">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#00AAFF]">
                    <LayoutDashboard size={14} />
                    {view === "appointments" ? "Appointments" : "Ledger"}
                  </div>
                  <h1 className="bebas mt-2 text-[clamp(34px,5vw,72px)] leading-[0.92] text-white">
                    {view === "appointments" ? "Booking Requests" : "Work Ledger"}
                  </h1>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[22px] border border-white/8 bg-white/[0.04] px-5 py-4">
                    <div className="text-[11px] uppercase tracking-[0.25em] text-zinc-500">Pending</div>
                    <div className="mt-2 text-3xl text-white">{pendingCount}</div>
                  </div>
                  <div className="rounded-[22px] border border-white/8 bg-white/[0.04] px-5 py-4">
                    <div className="text-[11px] uppercase tracking-[0.25em] text-zinc-500">
                      {view === "appointments" ? "Confirmed" : "Completed"}
                    </div>
                    <div className="mt-2 text-3xl text-white">
                      {view === "appointments" ? confirmedCount : completedLedgerCount}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => void loadDashboard()}
                      disabled={dashboardLoading}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/10 px-4 py-3 text-sm text-zinc-200 transition hover:border-[#00AAFF] hover:text-white disabled:opacity-50"
                    >
                      <RefreshCw size={15} className={dashboardLoading ? "animate-spin" : ""} />
                      {dashboardLoading ? "Refreshing" : "Refresh"}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-2 rounded-full border border-[#00AAFF]/30 bg-[#00AAFF] px-4 py-3 text-sm font-medium text-black transition hover:bg-[#00E5FF]"
                    >
                      <LogOut size={15} />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </header>

            <div className="px-5 py-5 md:px-7 md:py-7">
              {view === "appointments" ? (
                <div className="space-y-4">
                  {dashboard.appointments.map((appointment) => {
                    const draft = drafts[appointment.id] || {
                      adminMessage: "",
                      proposedDate: "",
                      proposedTime: "",
                    };

                    return (
                      <article
                        key={appointment.id}
                        className="rounded-[28px] border border-white/10 bg-[#0d0d0d]/95 p-5 md:p-6"
                      >
                        <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="text-2xl font-medium text-white">{appointment.name}</h3>
                              <span
                                className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.22em] ${statusTone(
                                  appointment.status,
                                )}`}
                              >
                                {appointment.status}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-zinc-400">
                              {appointment.service} for {appointment.vehicle}
                            </p>
                          </div>
                          <div className="text-sm text-zinc-500">
                            Requested {formatDate(appointment.created_at)}
                          </div>
                        </div>

                        <div className="grid gap-3 rounded-[22px] border border-white/8 bg-white/[0.02] p-4 text-sm text-zinc-300 md:grid-cols-2 xl:grid-cols-3">
                          <div>Email: {appointment.email}</div>
                          <div>Phone: {appointment.phone}</div>
                          <div>Date: {appointment.preferred_date}</div>
                          <div>Time: {appointment.preferred_time}</div>
                          <div className="xl:col-span-2">Location: {appointment.location}</div>
                          {appointment.notes ? (
                            <div className="md:col-span-2 xl:col-span-3">Notes: {appointment.notes}</div>
                          ) : null}
                        </div>

                        <div className="mt-5 grid gap-4 rounded-[24px] border border-[#00AAFF]/10 bg-[#111111] p-4 md:grid-cols-2">
                          <div className="float-group md:col-span-2">
                            <textarea
                              className="booking-input booking-textarea"
                              placeholder=" "
                              value={draft.adminMessage}
                              onChange={(event) =>
                                updateDraft(appointment.id, "adminMessage", event.target.value)
                              }
                            />
                            <label>Message To Customer</label>
                          </div>
                          <div className="float-group">
                            <input
                              className="booking-input"
                              type="date"
                              placeholder=" "
                              value={draft.proposedDate}
                              onChange={(event) =>
                                updateDraft(appointment.id, "proposedDate", event.target.value)
                              }
                            />
                            <label>Alternative Date</label>
                          </div>
                          <div className="float-group">
                            <input
                              className="booking-input"
                              type="time"
                              placeholder=" "
                              value={draft.proposedTime}
                              onChange={(event) =>
                                updateDraft(appointment.id, "proposedTime", event.target.value)
                              }
                            />
                            <label>Alternative Time</label>
                          </div>
                          <div className="flex flex-col gap-3 md:col-span-2 md:flex-row">
                            <button
                              onClick={() => void handleAppointmentAction(appointment, "confirmed")}
                              disabled={actioningId === appointment.id}
                              className="flex-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-5 py-3 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
                            >
                              {actioningId === appointment.id ? "Sending..." : "Accept + Email"}
                            </button>
                            <button
                              onClick={() => void handleAppointmentAction(appointment, "proposed")}
                              disabled={actioningId === appointment.id}
                              className="flex-1 rounded-full border border-[#00AAFF]/30 bg-[#00AAFF]/12 px-5 py-3 text-sm font-medium text-[#FFFFFF] transition hover:bg-[#00AAFF]/20 disabled:opacity-50"
                            >
                              {actioningId === appointment.id ? "Sending..." : "Send Free Slot"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}

                  {dashboard.appointments.length === 0 ? (
                    <div className="rounded-[26px] border border-dashed border-white/10 bg-[#0d0d0d]/80 px-6 py-16 text-center text-zinc-500">
                      No appointments yet.
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                  <section className="rounded-[28px] border border-white/10 bg-[#0d0d0d]/95 p-5 md:p-6">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-[#00AAFF]">Add Entry</p>
                    <h2 className="bebas mt-2 text-[38px] leading-none text-white">Create Ledger Item</h2>

                    <form onSubmit={handleLedgerCreate} className="mt-5 space-y-4">
                      <div className="float-group">
                        <select
                          className="booking-input"
                          value={ledgerForm.appointmentId}
                          onChange={(event) =>
                            setLedgerForm((current) => ({
                              ...current,
                              appointmentId: event.target.value,
                            }))
                          }
                        >
                          <option value="">Standalone ledger entry</option>
                          {dashboard.appointments.map((appointment) => (
                            <option key={appointment.id} value={appointment.id}>
                              {appointment.name} - {appointment.service}
                            </option>
                          ))}
                        </select>
                        <label>Link To Appointment</label>
                      </div>
                      <div className="float-group">
                        <input
                          className="booking-input"
                          placeholder=" "
                          value={ledgerForm.customerName}
                          onChange={(event) =>
                            setLedgerForm((current) => ({
                              ...current,
                              customerName: event.target.value,
                            }))
                          }
                          required
                        />
                        <label>Customer Name</label>
                      </div>
                      <div className="float-group">
                        <input
                          className="booking-input"
                          placeholder=" "
                          value={ledgerForm.service}
                          onChange={(event) =>
                            setLedgerForm((current) => ({
                              ...current,
                              service: event.target.value,
                            }))
                          }
                          required
                        />
                        <label>Service</label>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="float-group">
                          <input
                            className="booking-input"
                            type="date"
                            placeholder=" "
                            value={ledgerForm.workDate}
                            onChange={(event) =>
                              setLedgerForm((current) => ({
                                ...current,
                                workDate: event.target.value,
                              }))
                            }
                            required
                          />
                          <label>Work Date</label>
                        </div>
                        <div className="float-group">
                          <input
                            className="booking-input"
                            type="number"
                            step="0.01"
                            placeholder=" "
                            value={ledgerForm.amount}
                            onChange={(event) =>
                              setLedgerForm((current) => ({
                                ...current,
                                amount: event.target.value,
                              }))
                            }
                          />
                          <label>Amount</label>
                        </div>
                      </div>
                      <div className="float-group">
                        <select
                          className="booking-input"
                          value={ledgerForm.status}
                          onChange={(event) =>
                            setLedgerForm((current) => ({
                              ...current,
                              status: event.target.value,
                            }))
                          }
                        >
                          <option value="scheduled">Scheduled</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="follow-up">Follow Up</option>
                        </select>
                        <label>Work Status</label>
                      </div>
                      <div className="float-group">
                        <textarea
                          className="booking-input booking-textarea"
                          placeholder=" "
                          value={ledgerForm.notes}
                          onChange={(event) =>
                            setLedgerForm((current) => ({
                              ...current,
                              notes: event.target.value,
                            }))
                          }
                        />
                        <label>Notes</label>
                      </div>
                      <button
                        type="submit"
                        disabled={ledgerSaving}
                        className="w-full rounded-full border border-[#00E5FF] bg-[#00AAFF] px-5 py-4 font-serif text-[20px] tracking-[0.14em] text-black transition hover:bg-[#00E5FF] disabled:opacity-60"
                      >
                        {ledgerSaving ? "SAVING..." : "SAVE LEDGER ENTRY"}
                      </button>
                    </form>
                  </section>

                  <section className="rounded-[28px] border border-white/10 bg-[#0d0d0d]/95 p-5 md:p-6">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-[#00AAFF]">Recent Jobs</p>
                    <h2 className="bebas mt-2 text-[38px] leading-none text-white">Ledger Timeline</h2>
                    <div className="mt-5 space-y-3">
                      {dashboard.ledger.map((entry) => (
                        <article
                          key={entry.id}
                          className="rounded-[22px] border border-white/8 bg-white/[0.03] p-4"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="text-lg text-white">{entry.customer_name}</div>
                              <div className="mt-1 text-sm text-zinc-400">{entry.service}</div>
                            </div>
                            <span
                              className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.22em] ${statusTone(
                                entry.status,
                              )}`}
                            >
                              {entry.status}
                            </span>
                          </div>
                          <div className="mt-3 text-sm text-zinc-400">
                            {entry.work_date}
                            {entry.amount ? ` - $${entry.amount}` : ""}
                          </div>
                          {entry.notes ? (
                            <div className="mt-2 text-sm text-zinc-500">{entry.notes}</div>
                          ) : null}
                        </article>
                      ))}
                      {dashboard.ledger.length === 0 ? (
                        <div className="rounded-[24px] border border-dashed border-white/10 px-6 py-12 text-center text-zinc-500">
                          No ledger items yet.
                        </div>
                      ) : null}
                    </div>
                  </section>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}


