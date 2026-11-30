"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type {
  MemberRole,
  MemberSummary,
  RoleFilter,
  TeamOverview
} from "@team/contracts";
import { createTeamClient } from "@/lib/api";

export interface TeamShowcaseClient {
  getTeamOverview: () => Promise<TeamOverview>;
  listMembers: (role?: RoleFilter) => Promise<MemberSummary[]>;
}

const ROLE_FILTERS: readonly RoleFilter[] = ["All", "PM", "BA", "FE", "BE"];

const ROLE_BADGE_STYLES: Record<MemberRole, string> = {
  PM: "bg-blue-50 text-blue-700 ring-blue-600/20",
  BA: "bg-violet-50 text-violet-700 ring-violet-600/20",
  FE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  BE: "bg-amber-50 text-amber-800 ring-amber-600/20"
};

export function TeamShowcase({
  client
}: {
  client?: TeamShowcaseClient;
}) {
  const [team, setTeam] = useState<TeamOverview | null>(null);
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [activeRole, setActiveRole] = useState<RoleFilter>("All");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const api = client ?? createTeamClient();
    let active = true;

    async function loadTeam() {
      try {
        const teamData = await api.getTeamOverview();
        if (active) setTeam(teamData);
      } catch {
        // Overview falls back gracefully to static team copy if API is offline
      }
    }

    void loadTeam();
    return () => {
      active = false;
    };
  }, [client, reloadKey]);

  useEffect(() => {
    const api = client ?? createTeamClient();
    let active = true;
    setLoading(true);
    setErrorMsg(null);

    async function loadMembers() {
      try {
        const memberList = await api.listMembers(activeRole);
        if (active) setMembers(memberList);
      } catch {
        if (active) {
          setErrorMsg(
            "Không thể tải danh sách thành viên từ máy chủ. Vui lòng thử lại."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadMembers();
    return () => {
      active = false;
    };
  }, [client, activeRole, reloadKey]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="text-base font-bold tracking-tight text-slate-900">
            {team?.name ?? "AI in Action 2026 Team"}
          </span>
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#members" className="hover:text-slate-900">
              Thành viên
            </a>
            <a href="#contact" className="hover:text-slate-900">
              Liên hệ
            </a>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:pt-20">
        <div className="rounded-3xl bg-slate-900 px-6 py-10 text-white shadow-xl sm:px-12 sm:py-16">
          <span className="inline-flex items-center rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-200 ring-1 ring-inset ring-blue-400/30">
            Đội ngũ sản phẩm • PM · BA · FE · BE
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            {team?.name ?? "AI in Action 2026 Team"}
          </h1>
          <p className="mt-4 max-w-2xl text-base font-medium text-blue-100 sm:text-lg">
            {team?.slogan ??
              "Xây dựng sản phẩm số chuẩn mực từ phân tích nghiệp vụ đến vận hành thực tế"}
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            {team?.description ??
              "Đội ngũ 4 thành viên chuyên trách PM, BA, FE, BE phối hợp theo quy trình SDLC hiện đại."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#members"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
            >
              Khám phá đội ngũ
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/25 transition hover:bg-white/20"
            >
              Liên hệ hợp tác
            </a>
          </div>
        </div>
      </section>

      <section id="members" className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Thành viên nòng cốt
            </h2>
            <p className="text-sm text-slate-600 sm:text-base">
              Gặp gỡ 4 vai trò phối hợp xuyên suốt vòng đời phát triển sản phẩm.
            </p>
          </div>

          <div
            role="group"
            aria-label="Lọc theo vai trò"
            className="flex flex-wrap gap-2"
          >
            {ROLE_FILTERS.map((role) => {
              const selected = activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveRole(role)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? "bg-slate-900 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                data-testid="member-skeleton"
                className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-12 rounded bg-slate-200" />
                    <div className="h-4 w-32 rounded bg-slate-200" />
                  </div>
                </div>
                <div className="mt-4 h-12 rounded bg-slate-100" />
                <div className="mt-6 h-10 rounded-xl bg-slate-200" />
              </div>
            ))}
          </div>
        )}

        {!loading && errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="text-sm font-semibold text-red-900 sm:text-base">
              {errorMsg}
            </p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-xl bg-red-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
            >
              Thử lại
            </button>
          </div>
        )}

        {!loading && !errorMsg && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {members.map((member) => (
              <article
                key={member.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-full border border-slate-200 object-cover"
                    />
                    <div className="min-w-0">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${ROLE_BADGE_STYLES[member.role]}`}
                      >
                        {member.role}
                      </span>
                      <h3 className="mt-1 truncate text-base font-semibold text-slate-900">
                        {member.name}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {member.roleTitle}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {member.shortBio}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <Link
                    href={`/members/${encodeURIComponent(member.id)}`}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    Xem chi tiết
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer id="contact" className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Liên hệ hợp tác cùng {team?.name ?? "Team"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Trao đổi dự án, tuyển dụng hoặc tư vấn kỹ thuật trực tiếp qua email.
            </p>
          </div>
          <a
            href={`mailto:${team?.contactEmail ?? "kiethk.dt.vn@gmail.com"}`}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            {team?.contactEmail ?? "kiethk.dt.vn@gmail.com"}
          </a>
        </div>
      </footer>
    </div>
  );
}
