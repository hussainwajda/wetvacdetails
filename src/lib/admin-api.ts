const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "";
const tokenStorageKey = "wetvac_admin_jwt";

export type Appointment = {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  vehicle: string;
  service: string;
  preferred_date: string;
  preferred_time: string;
  notes: string;
  status: "pending" | "confirmed" | "proposed";
  admin_message: string;
  proposed_date: string | null;
  proposed_time: string | null;
  created_at: string;
  updated_at: string;
};

export type LedgerEntry = {
  id: string;
  appointment_id: string | null;
  customer_name: string;
  service: string;
  work_date: string;
  amount: string | number | null;
  status: string;
  notes: string;
  created_at: string;
};

export type AdminUser = {
  email: string;
  displayName: string;
};

type RequestOptions = {
  method?: string;
  body?: unknown;
  authorized?: boolean;
};

class AdminApi {
  getToken() {
    return window.localStorage.getItem(tokenStorageKey);
  }

  setToken(token: string) {
    window.localStorage.setItem(tokenStorageKey, token);
  }

  clearToken() {
    window.localStorage.removeItem(tokenStorageKey);
  }

  async request<T>(path: string, options: RequestOptions = {}) {
    const headers = new Headers({
      "Content-Type": "application/json",
    });

    if (options.authorized) {
      const token = this.getToken();
      if (!token) {
        throw new Error("Admin login required.");
      }
      headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`${apiBaseUrl}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | T
      | null;

    if (!response.ok) {
      throw new Error((payload as { error?: string } | null)?.error || "Request failed.");
    }

    return payload as T;
  }

  login(email: string, password: string) {
    return this.request<{ token: string; user: AdminUser }>("/api/admin/login", {
      method: "POST",
      body: { email, password },
    });
  }

  me() {
    return this.request<{ user: AdminUser }>("/api/admin/me", { authorized: true });
  }

  dashboard() {
    return this.request<{
      user: AdminUser;
      appointments: Appointment[];
      ledger: LedgerEntry[];
    }>("/api/admin/dashboard", { authorized: true });
  }

  updateAppointment(body: {
    appointmentId: string;
    action: "confirmed" | "proposed";
    adminMessage?: string;
    proposedDate?: string;
    proposedTime?: string;
  }) {
    return this.request<{
      appointment: Appointment;
      emailSent: boolean;
      warning?: string | null;
    }>("/api/admin/appointments", {
      method: "POST",
      authorized: true,
      body,
    });
  }

  createLedgerEntry(body: {
    appointmentId?: string | null;
    customerName: string;
    service: string;
    workDate: string;
    amount?: string;
    status: string;
    notes?: string;
  }) {
    return this.request<{ entry: LedgerEntry }>("/api/admin/ledger", {
      method: "POST",
      authorized: true,
      body,
    });
  }

  logout() {
    return this.request<{ ok: boolean }>("/api/admin/logout", {
      method: "POST",
      authorized: true,
    });
  }
}

export const adminApi = new AdminApi();

