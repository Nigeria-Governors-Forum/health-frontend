"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FaEdit,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaSearch,
  FaShieldAlt,
  FaTrash,
  FaUserPlus,
} from "react-icons/fa";
import { Endpoints, httpClient } from "@/app/api-client/src";
import { SHP_STATES } from "@/app/official-portal/data/shpData";

export interface ManagedUser {
  id: string;
  username: string;
  email: string;
  role: string;
  state: string;
  organization?: string | null;
  assignedSections?: string[];
  isActive?: boolean;
  createdAt?: string;
}

const ADMIN_ALLOWED_ROLES = new Set([
  "ngf",
  "h-admin",
  "s-admin",
  "admin",
  "administrator",
]);

const ROLE_OPTIONS: Array<{
  value: string;
  label: string;
  badgeClass: string;
}> = [
    {
      value: "dhprs",
      label: "DHPRS (State Coordinator)",
      badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    {
      value: "mda",
      label: "MDA Officer (Section Contributor)",
      badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    },
    {
      value: "hch",
      label: "Commissioner for Health (HCH)",
      badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    },
    {
      value: "ngf",
      label: "NGF National Secretariat",
      badgeClass: "bg-green-50 text-[#017F01] border-green-300",
    },
    {
      value: "h-admin",
      label: "Health Admin (h-admin)",
      badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    },
    {
      value: "s-admin",
      label: "Super Admin (s-admin)",
      badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
    },
    {
      value: "user",
      label: "Dashboard User (user)",
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    },
    {
      value: "gov",
      label: "Governor / Viewer (gov)",
      badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    },
  ];

const MDA_SECTIONS: Array<{ id: string; label: string }> = [
  { id: "dem", label: "Demographics & Context" },
  { id: "cap", label: "Health System Capacity" },
  { id: "fin", label: "Health Financing" },
  { id: "sc", label: "Governance & Scorecard" },
  { id: "cov", label: "Service Coverage & Outcomes" },
  { id: "inn", label: "Innovations & Reforms" },
];

const STATE_OPTIONS = ["All", ...SHP_STATES];

function normalizeRole(role?: string | null): string {
  const lower = String(role || "").trim().toLowerCase();
  if (lower === "admin" || lower === "administrator") return "s-admin";
  return lower;
}

function getRoleMeta(role?: string | null) {
  const normalized = normalizeRole(role);
  return (
    ROLE_OPTIONS.find((item) => item.value === normalized) || {
      value: normalized || "user",
      label: normalized || "Unknown",
      badgeClass: "bg-gray-100 text-gray-700 border-gray-200",
    }
  );
}

interface FormState {
  username: string;
  email: string;
  password: string;
  role: string;
  state: string;
  organization: string;
  assignedSections: string[];
  isActive: boolean;
}

const INITIAL_FORM: FormState = {
  username: "",
  email: "",
  password: "",
  role: "dhprs",
  state: "Abia",
  organization: "",
  assignedSections: [],
  isActive: true,
};

export default function UserManagementView({
  title = "User & Role Management",
  subtitle = "Create user accounts, assign portal roles and states, update credentials, and reset passwords.",
}: {
  title?: string;
  subtitle?: string;
}) {
  const [currentUser, setCurrentUser] = useState<{
    id?: string;
    email?: string;
    username?: string;
    role?: string;
  } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [resetTarget, setResetTarget] = useState<ManagedUser | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [resetConfirmValue, setResetConfirmValue] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const hasAdminAccess = useMemo(() => {
    const normalized = normalizeRole(currentUser?.role);
    return ADMIN_ALLOWED_ROLES.has(normalized);
  }, [currentUser?.role]);

  useEffect(() => {
    let active = true;
    const loadCurrentUser = async () => {
      try {
        if (typeof window !== "undefined") {
          const cached = localStorage.getItem("user");
          if (cached) {
            const parsed = JSON.parse(cached);
            if (active && parsed) {
              setCurrentUser(parsed);
            }
          }
        }
        const profile = await httpClient.get<any>(Endpoints.auth.profile);
        if (active && profile) {
          setCurrentUser(profile);
        }
      } catch {
        // Keep cached user if profile call fails transiently
      } finally {
        if (active) setAuthChecked(true);
      }
    };
    void loadCurrentUser();
    return () => {
      active = false;
    };
  }, []);

  const fetchUsers = useCallback(async () => {
    if (!hasAdminAccess) return;
    setLoadingUsers(true);
    try {
      const response = await httpClient.get<any>(Endpoints.users.list);
      const list = Array.isArray(response?.users)
        ? response.users
        : Array.isArray(response)
          ? response
          : [];
      setUsers(list);
    } catch (err: any) {
      toast.error(err?.message || "Failed to fetch users");
    } finally {
      setLoadingUsers(false);
    }
  }, [hasAdminAccess]);

  useEffect(() => {
    if (authChecked && hasAdminAccess) {
      void fetchUsers();
    }
  }, [authChecked, hasAdminAccess, fetchUsers]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (
        name === "role" &&
        !editingUser &&
        ["ngf", "h-admin", "s-admin"].includes(value) &&
        SHP_STATES.includes(prev.state)
      ) {
        next.state = "All";
      }
      if (name === "role" && value !== "mda") {
        next.assignedSections = [];
      }
      return next;
    });
  };

  const toggleAssignedSection = (sectionId: string) => {
    setForm((prev) => {
      const exists = prev.assignedSections.includes(sectionId);
      return {
        ...prev,
        assignedSections: exists
          ? prev.assignedSections.filter((s) => s !== sectionId)
          : [...prev.assignedSections, sectionId],
      };
    });
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingUser(null);
    setShowFormPassword(false);
  };

  const handleEditClick = (user: ManagedUser) => {
    const normalizedRole = normalizeRole(user.role);
    setEditingUser(user);
    setShowFormPassword(false);
    setForm({
      username: user.username || "",
      email: user.email || "",
      password: "",
      role: normalizedRole || "dhprs",
      state: user.state || "All",
      organization: user.organization || "",
      assignedSections: Array.isArray(user.assignedSections)
        ? user.assignedSections
        : [],
      isActive: user.isActive ?? true,
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username.trim() || !form.email.trim()) {
      toast.error("Username and email are required.");
      return;
    }

    if (!editingUser && form.password.trim().length < 6) {
      toast.error("Password must be at least 6 characters when creating a user.");
      return;
    }

    if (editingUser && form.password.trim() && form.password.trim().length < 6) {
      toast.error("Updated password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const basePayload = {
        username: form.username.trim(),
        email: form.email.trim(),
        role: form.role,
        state: form.state || "All",
        organization: form.organization.trim() || undefined,
        assignedSections:
          form.role === "mda" ? form.assignedSections : [],
        isActive: form.isActive,
      };

      if (editingUser) {
        const updatePayload: Record<string, any> = { ...basePayload };
        if (form.password.trim()) {
          updatePayload.password = form.password.trim();
        }
        await httpClient.put(
          `${Endpoints.users.list}/${editingUser.id}`,
          updatePayload
        );
        toast.success(
          form.password.trim()
            ? "User details and password updated."
            : "User updated successfully."
        );
      } else {
        await httpClient.post(Endpoints.auth.register, {
          ...basePayload,
          password: form.password.trim(),
        });
        toast.success("User created and assigned successfully.");
      }

      resetForm();
      await fetchUsers();
    } catch (err: any) {
      toast.error(err?.message || "Failed to save user.");
    } finally {
      setSubmitting(false);
    }
  };

  const openResetModal = (user: ManagedUser) => {
    setResetTarget(user);
    setResetPasswordValue("");
    setResetConfirmValue("");
    setShowResetPassword(false);
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    const trimmed = resetPasswordValue.trim();
    if (trimmed.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (trimmed !== resetConfirmValue.trim()) {
      toast.error("Password confirmation does not match.");
      return;
    }

    setResetSubmitting(true);
    try {
      await httpClient.post(Endpoints.auth.resetPassword, {
        email: resetTarget.email,
        newPassword: trimmed,
      });
      toast.success(`Password reset for ${resetTarget.email}.`);
      setResetTarget(null);
      setResetPasswordValue("");
      setResetConfirmValue("");
    } catch (err: any) {
      toast.error(err?.message || "Failed to reset password.");
    } finally {
      setResetSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteSubmitting(true);
    try {
      await httpClient.delete(`${Endpoints.users.list}/${deleteTarget.id}`);
      toast.success(`Deleted ${deleteTarget.email}.`);
      if (editingUser?.id === deleteTarget.id) {
        resetForm();
      }
      setDeleteTarget(null);
      await fetchUsers();
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete user.");
    } finally {
      setDeleteSubmitting(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const normalizedRole = normalizeRole(u.role);
      if (roleFilter !== "all" && normalizedRole !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        u.username?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.state?.toLowerCase().includes(q) ||
        (u.organization || "").toLowerCase().includes(q) ||
        normalizedRole.includes(q)
      );
    });
  }, [users, searchQuery, roleFilter]);

  const activeCount = useMemo(
    () => users.filter((u) => u.isActive !== false).length,
    [users]
  );

  if (!authChecked) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-600">
        Checking administrator permissions...
      </div>
    );
  }

  if (!hasAdminAccess) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 max-w-2xl mx-auto mt-6 text-center space-y-2">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 mx-auto">
          <FaShieldAlt className="text-xl" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">
          Administrator Access Required
        </h2>
        <p className="text-sm text-slate-600">
          Only NGF Secretariat (<code>ngf</code>), Health Admin (
          <code>h-admin</code>), and Super Admin (<code>s-admin</code>) accounts
          can create users, assign roles, or reset passwords.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#DCE5DD] shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B3D17]">
            {title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-lg bg-[#EEF6EC] text-[#017F01] border border-[#CBE1C9]">
            {users.length} Total Users
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-slate-50 text-slate-700 border border-slate-200">
            {activeCount} Active
          </span>
        </div>
      </div>

      {/* Create / Edit User Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-[#DCE5DD] shadow-sm p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF6EC] text-[#017F01]">
              {editingUser ? <FaEdit /> : <FaUserPlus />}
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B3D17]">
                {editingUser
                  ? `Edit User: ${editingUser.username}`
                  : "Create New User"}
              </h2>
              <p className="text-xs text-slate-500">
                {editingUser
                  ? "Update account details, role assignment, active status, or enter a new password below."
                  : "Assign role, state coverage, and initial password for dashboard or official portal login."}
              </p>
            </div>
          </div>

          {editingUser && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name / Username *
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. Dr. Ada Obi"
              required
              className="text-black w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#017F01]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. ada.obi@abia.gov.ng"
              required
              className="text-black w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#017F01]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {editingUser
                ? "New Password (optional)"
                : "Initial Password *"}
            </label>
            <div className="relative">
              <input
                type={showFormPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder={
                  editingUser
                    ? "Leave blank to keep current password"
                    : "Minimum 6 characters"
                }
                required={!editingUser}
                className="text-black w-full pl-3 pr-10 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#017F01]"
              />
              <button
                type="button"
                onClick={() => setShowFormPassword((v) => !v)}
                aria-label={showFormPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-2.5 flex items-center text-slate-500 hover:text-slate-700"
              >
                {showFormPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned Role *
            </label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="text-black w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#017F01]"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assigned State / Scope *
            </label>
            <select
              name="state"
              value={form.state}
              onChange={handleChange}
              className="text-black w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#017F01]"
            >
              {STATE_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st === "All" ? "All States (National)" : st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Organization / Ministry
            </label>
            <input
              type="text"
              name="organization"
              value={form.organization}
              onChange={handleChange}
              placeholder="e.g. State Ministry of Health"
              className="text-black w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#017F01]"
            />
          </div>
        </div>

        {form.role === "mda" && (
          <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-4 space-y-2">
            <div className="text-xs font-bold text-sky-900">
              Assigned SHP Sections for MDA Contributor
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {MDA_SECTIONS.map((sec) => {
                const checked = form.assignedSections.includes(sec.id);
                return (
                  <label
                    key={sec.id}
                    className="flex items-center gap-2 text-xs text-slate-800 bg-white border border-sky-100 rounded-md px-2.5 py-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAssignedSection(sec.id)}
                      className="rounded text-[#017F01] focus:ring-[#017F01]"
                    />
                    <span>{sec.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, isActive: e.target.checked }))
              }
              className="h-4 w-4 rounded text-[#017F01] focus:ring-[#017F01]"
            />
            <span>Account is active (allow sign in)</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#017F01] hover:bg-[#026A02] text-white text-sm font-bold shadow-sm disabled:opacity-60"
          >
            {submitting
              ? editingUser
                ? "Saving changes..."
                : "Creating user..."
              : editingUser
                ? "Save User Changes"
                : "Create User"}
          </button>
        </div>
      </form>

      {/* Users Table Card */}
      <div className="bg-white rounded-xl border border-[#DCE5DD] shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-bold text-[#0B3D17]">
            Registered Users ({filteredUsers.length})
          </h2>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, state..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#017F01]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#017F01]"
            >
              <option value="all">All Roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-[#EEF6EC] text-[#0B3D17] border-b border-[#DCE5DD] text-xs uppercase tracking-wider">
                <th className="py-3 px-3 font-bold">User</th>
                <th className="py-3 px-3 font-bold">Role</th>
                <th className="py-3 px-3 font-bold">State &amp; Organization</th>
                <th className="py-3 px-3 font-bold">Status</th>
                <th className="py-3 px-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingUsers ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No users match the current filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const roleMeta = getRoleMeta(u.role);
                  const isSelf =
                    currentUser?.id === u.id ||
                    (currentUser?.email &&
                      u.email &&
                      currentUser.email.toLowerCase() === u.email.toLowerCase());
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">
                          {u.username || "—"}
                          {isSelf && (
                            <span className="ml-2 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${roleMeta.badgeClass}`}
                        >
                          {roleMeta.value}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800">
                          {u.state || "All"}
                        </div>
                        {u.organization && (
                          <div className="text-xs text-slate-500">
                            {u.organization}
                          </div>
                        )}
                        {roleMeta.value === "mda" &&
                          Array.isArray(u.assignedSections) &&
                          u.assignedSections.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {u.assignedSections.map((sec) => (
                                <span
                                  key={sec}
                                  className="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-sky-50 text-sky-800 border border-sky-200"
                                >
                                  {sec}
                                </span>
                              ))}
                            </div>
                          )}
                      </td>
                      <td className="py-3 px-3">
                        {u.isActive !== false ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditClick(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                            title="Edit user, role, or password"
                          >
                            <FaEdit />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openResetModal(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-[#EEF6EC] text-[#017F01] border border-[#CBE1C9] hover:bg-[#dff0dc]"
                            title="Reset password"
                          >
                            <FaKey />
                            <span>Reset Password</span>
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(isSelf)}
                            onClick={() => setDeleteTarget(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed"
                            title={
                              isSelf
                                ? "Cannot delete your own signed-in account"
                                : "Delete user"
                            }
                          >
                            <FaTrash />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-[#0B3D17]">
                  Reset User Password
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Set a new password for{" "}
                  <span className="font-semibold text-slate-900">
                    {resetTarget.username}
                  </span>{" "}
                  ({resetTarget.email}).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    New Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetPasswordValue("demo1234");
                      setResetConfirmValue("demo1234");
                    }}
                    className="text-[11px] font-semibold text-[#017F01] hover:underline"
                  >
                    Use demo1234
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showResetPassword ? "text" : "password"}
                    value={resetPasswordValue}
                    onChange={(e) => setResetPasswordValue(e.target.value)}
                    placeholder="Enter new password (min 6 chars)"
                    required
                    className="w-full pl-3 pr-10 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#017F01]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword((v) => !v)}
                    className="absolute inset-y-0 right-2.5 flex items-center text-slate-500"
                  >
                    {showResetPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm New Password *
                </label>
                <input
                  type={showResetPassword ? "text" : "password"}
                  value={resetConfirmValue}
                  onChange={(e) => setResetConfirmValue(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#017F01]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetSubmitting}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-[#017F01] hover:bg-[#026A02] text-white disabled:opacity-60"
                >
                  {resetSubmitting ? "Resetting..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              Delete User Account?
            </h3>
            <p className="text-sm text-slate-600">
              Are you sure you want to permanently remove{" "}
              <span className="font-semibold text-slate-900">
                {deleteTarget.username}
              </span>{" "}
              ({deleteTarget.email})? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-60"
              >
                {deleteSubmitting ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
