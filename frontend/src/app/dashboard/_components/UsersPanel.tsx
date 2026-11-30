"use client";

import { useState } from "react";
import { UserResponse } from "@/types/auth";
import { formatDateTimeLabel } from "@/utils/formatters";

export interface UsersPanelProps {
  users: UserResponse[];
  errorMessage: string | null;
}

const resolveStatusStyle = (status: string): string => {
  const normalized = status.toUpperCase();
  if (normalized === "ACTIVE") {
    return "bg-[#ECFDF3] text-[#067647] border-[#ABEFC6]";
  }
  if (normalized === "LOCKED") {
    return "bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]";
  }
  return "bg-[#F5F1EC] text-[#5C4033] border-[#EAE3DB]";
};

export const UsersPanel = ({ users, errorMessage }: UsersPanelProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ROLE_ADMIN" | "ROLE_CUSTOMER">("ALL");

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    if (roleFilter !== "ALL" && !user.roles.includes(roleFilter)) {
      return false;
    }
    if (normalizedSearch.length === 0) {
      return true;
    }
    return (
      user.fullName.toLowerCase().includes(normalizedSearch) ||
      user.email.toLowerCase().includes(normalizedSearch) ||
      (user.phone || "").toLowerCase().includes(normalizedSearch)
    );
  });

  return (
    <section className="rounded-3xl bg-white border border-[#EAE3DB] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E3C]">
            User Service (:8082)
          </p>
          <h2 className="font-serif text-xl font-medium text-[#1F1916]">
            Member &amp; Staff Directory ({filteredUsers.length})
          </h2>
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search name, email, phone..."
          className="w-full sm:w-64 px-4 py-2 rounded-full bg-[#FAF8F5]
            border border-[#E5DDD3] text-xs text-[#1F1916] placeholder-[#94877C]
            focus:outline-none focus:bg-white focus:border-[#5C4033]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["ALL", "ROLE_ADMIN", "ROLE_CUSTOMER"] as const).map((roleOption) => (
          <button
            key={roleOption}
            type="button"
            onClick={() => setRoleFilter(roleOption)}
            className={`px-3 py-1 rounded-full text-[11px] font-medium border
              transition-colors ${
                roleFilter === roleOption
                  ? "bg-[#3E2723] border-[#3E2723] text-white"
                  : "bg-[#FAF8F5] border-[#EAE3DB] text-[#5C4033] hover:border-[#8B5E3C]"
              }`}
          >
            {roleOption}
          </button>
        ))}
      </div>

      {errorMessage && (
        <div
          className="rounded-xl border border-red-200 bg-[#FEF3F2]
            p-4 text-xs text-[#B42318] font-medium"
        >
          {errorMessage}
        </div>
      )}

      {!errorMessage && filteredUsers.length === 0 && (
        <div
          className="rounded-2xl border border-dashed border-[#D8CFC4]
            bg-[#FAF8F5] p-10 text-center text-xs text-[#6E6259]"
        >
          No users match the current filter.
        </div>
      )}

      {filteredUsers.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="border-b border-[#EAE3DB] text-[10px] uppercase
                  tracking-wider text-[#6E6259]"
              >
                <th className="py-3 pr-4 font-semibold">Full Name</th>
                <th className="py-3 pr-4 font-semibold">Email</th>
                <th className="py-3 pr-4 font-semibold">Phone</th>
                <th className="py-3 pr-4 font-semibold">Roles</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFEA]">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                  <td className="py-3.5 pr-4 font-medium text-[#1F1916]">{user.fullName}</td>
                  <td className="py-3.5 pr-4 text-[#5C4033]">{user.email}</td>
                  <td className="py-3.5 pr-4 text-[#6E6259]">{user.phone || "—"}</td>
                  <td className="py-3.5 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <span
                          key={role}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            role.toUpperCase() === "ROLE_ADMIN"
                              ? "bg-[#3E2723] text-white"
                              : "bg-[#F5F1EC] text-[#5C4033]"
                          }`}
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5
                        text-[10px] font-semibold ${resolveStatusStyle(user.status)}`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-[#6E6259] whitespace-nowrap">
                    {formatDateTimeLabel(user.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
