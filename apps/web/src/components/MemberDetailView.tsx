"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiClientError, type MemberDetail, type MemberRole } from "@team/contracts";
import { createTeamClient } from "@/lib/api";

export interface MemberDetailClient {
  getMemberById: (id: string) => Promise<MemberDetail>;
}

const ROLE_BADGE_STYLES: Record<MemberRole, string> = {
  PM: "bg-blue-50 text-blue-700 ring-blue-600/20",
  BA: "bg-violet-50 text-violet-700 ring-violet-600/20",
  FE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  BE: "bg-amber-50 text-amber-800 ring-amber-600/20"
};

export function MemberDetailView({
  memberId,
  client
}: {
  memberId: string;
  client?: MemberDetailClient;
}) {
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorKind, setErrorKind] = useState<"none" | "not_found" | "error">("none");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const api = client ?? createTeamClient();
    let active = true;
    setLoading(true);
    setErrorKind("none");

    async function load() {
      try {
        const detail = await api.getMemberById(memberId);
        if (active) setMember(detail);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError && err.status === 404) {
          setErrorKind("not_found");
        } else {
          setErrorKind("error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [memberId, client, reloadKey]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        ← Quay lại danh sách thành viên
      </Link>

      {loading && (
        <div className="mt-8 animate-pulse rounded-3xl border border-slate-200 bg-white p-8">
          <div className="h-8 w-56 rounded bg-slate-200" />
          <div className="mt-4 h-4 w-full rounded bg-slate-100" />
          <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
        </div>
      )}

      {!loading && errorKind === "not_found" && (
        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">
            Không tìm thấy hồ sơ thành viên
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Thành viên bạn tìm không tồn tại hoặc đã thay đổi mã định danh.
          </p>
        </div>
      )}

      {!loading && errorKind === "error" && (
        <div
          role="alert"
          className="mt-8 rounded-3xl border border-red-200 bg-red-50 p-8 text-center"
        >
          <p className="text-base font-semibold text-red-900">
            Không thể tải hồ sơ thành viên từ máy chủ.
          </p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && member && (
        <article className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <img
              src={member.avatarUrl}
              alt={member.name}
              width={96}
              height={96}
              className="h-24 w-24 rounded-full border border-slate-200 object-cover"
            />
            <div>
              <span
                className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${ROLE_BADGE_STYLES[member.role]}`}
              >
                {member.role}
              </span>
              <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                {member.name}
              </h1>
              <p className="text-sm font-medium text-slate-600">
                {member.roleTitle}
              </p>
            </div>
          </div>

          <p className="mt-6 text-base leading-7 text-slate-700">
            {member.shortBio}
          </p>

          <section className="mt-8">
            <h2 className="text-lg font-semibold text-slate-900">Kinh nghiệm</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
              {member.experience}
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-semibold text-slate-900">
              Kỹ năng nổi bật
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {member.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-semibold text-slate-900">
              Dự án tiêu biểu
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {member.featuredProjects.map((project) => (
                <div
                  key={project.name}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <h3 className="font-semibold text-slate-900">
                    {project.name}
                  </h3>
                  <p className="text-xs font-medium text-blue-700">
                    {project.role}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    {project.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Kênh liên hệ
            </h2>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href={`mailto:${member.contacts.email}`}
                className="inline-flex items-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
              >
                Email: {member.contacts.email}
              </a>
              {member.contacts.linkedin && (
                <a
                  href={member.contacts.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  LinkedIn
                </a>
              )}
              {member.contacts.github && (
                <a
                  href={member.contacts.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  GitHub
                </a>
              )}
            </div>
          </section>
        </article>
      )}
    </main>
  );
}
