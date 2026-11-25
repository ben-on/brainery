import { useState, useEffect, useRef, type FormEvent } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { api, setCSRF } from "../services/api";
import type { Application, Contact, Challenge } from "../types";
import { Intro, ErrorState, Loading } from "../components/ui";
const statuses = [
  "New",
  "Under Review",
  "Contacted",
  "Accepted",
  "Waitlisted",
  "Rejected",
];
function ApplicationDetails({
  application: a,
  close,
}: {
  application: Application;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="application-title"
      onCancel={close}
      onClose={close}
    >
      <button className="button secondary" autoFocus onClick={close}>
        Close details
      </button>
      <h2 id="application-title">{a.parent_name}</h2>
      <p>
        {a.email}
        <br />
        {a.phone}
      </p>
      <p>
        Grade {a.grade} · {a.track} · {a.status}
      </p>
      <h3>Experience</h3>
      <p>{a.experience || "None provided"}</p>
      <h3>Comments</h3>
      <p>{a.comments || "None provided"}</p>
    </dialog>
  );
}
export default function Admin() {
  const client = useQueryClient();
  const [tab, setTab] = useState("Overview");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const me = useQuery({
    queryKey: ["admin-me"],
    queryFn: async () => {
      const v = await api<{ email: string; csrf_token: string }>("/admin/me");
      setCSRF(v.csrf_token);
      return v;
    },
    retry: false,
    staleTime: 0,
  });
  const login = useMutation({
    mutationFn: () =>
      api<{ csrf_token: string }>("/admin/login", "POST", { email, password }),
    onSuccess: (v) => {
      setCSRF(v.csrf_token);
      setPassword("");
      client.invalidateQueries({ queryKey: ["admin-me"] });
    },
  });
  async function logout() {
    try {
      await api("/admin/logout", "POST", {});
      setCSRF("");
      client.setQueryData(["admin-me"], null);
      client.removeQueries({ predicate: (q) => q.queryKey[0] !== "admin-me" });
    } catch (e) {
      setError((e as Error).message);
    }
  }
  if (me.isLoading) return <Loading />;
  if (!me.data)
    return (
      <div className="section-wrap login-wrap">
        <Intro eyebrow="Brainery administration" title="Welcome back." />
        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            login.mutate();
          }}
        >
          <label className="form-field">
            Admin email
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="form-field">
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {login.error && (
            <p className="field-error" role="alert">
              {login.error.message}
            </p>
          )}
          <button className="button" disabled={login.isPending}>
            {login.isPending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    );
  return (
    <div className="section-wrap admin">
      <div className="admin-header">
        <Intro
          eyebrow="Brainery administration"
          title="A place to keep things moving."
        />
        <div>
          <p>{me.data.email}</p>
          <button className="button secondary" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>
      {error && <ErrorState error={new Error(error)} />}
      <nav className="category-tabs" aria-label="Admin sections">
        {[
          "Overview",
          "Applications",
          "Inquiries",
          "Challenges",
          "Settings",
        ].map((t) => (
          <button
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
            key={t}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "Overview" ? (
        <Overview />
      ) : tab === "Applications" ? (
        <Applications />
      ) : tab === "Inquiries" ? (
        <Inquiries />
      ) : tab === "Challenges" ? (
        <Challenges />
      ) : (
        <Settings />
      )}
    </div>
  );
}
function Overview() {
  const q = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => api<Record<string, number>>("/admin/dashboard"),
  });
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorState error={q.error} retry={() => q.refetch()} />;
  return (
    <div className="dashboard-stats">
      {Object.entries(q.data || {}).map(([k, v]) => (
        <article key={k}>
          <span>
            {k === "new"
              ? "New applications"
              : k === "inquiries"
                ? "Unresolved inquiries"
                : k === "challenges"
                  ? "Published challenges"
                  : "Total applications"}
          </span>
          <strong>{v}</strong>
        </article>
      ))}
    </div>
  );
}
function Pager({
  page,
  total,
  setPage,
}: {
  page: number;
  total: number;
  setPage: (p: number) => void;
}) {
  return (
    <div className="pager">
      <button
        className="button secondary"
        disabled={page === 1}
        onClick={() => setPage(page - 1)}
      >
        Previous
      </button>
      <span>
        Page {page} · {total} results
      </span>
      <button
        className="button secondary"
        disabled={page * 20 >= total}
        onClick={() => setPage(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
function Applications() {
  const [grade, setGrade] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Application>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const client = useQueryClient();
  const q = useQuery({
    queryKey: ["applications", grade, status, page],
    queryFn: () =>
      api<{ items: Application[]; total: number }>(
        `/admin/applications?grade=${grade}&status=${encodeURIComponent(status)}&page=${page}`,
      ),
  });
  async function update(id: number, s: string) {
    setPending(true);
    setError("");
    try {
      await api(`/admin/applications/${id}`, "PATCH", { status: s });
      setSelected((v) => (v ? { ...v, status: s } : v));
      await client.invalidateQueries({ queryKey: ["applications"] });
      client.invalidateQueries({ queryKey: ["admin-dashboard"] });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <div className="filters">
        <label>
          Grade
          <select
            value={grade}
            onChange={(e) => {
              setGrade(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All grades</option>
            {[7, 8, 9, 10, 11, 12].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="field-error">
          {error}
        </p>
      )}
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorState error={q.error} />
      ) : (
        <>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Parent / guardian</th>
                  <th>Grade</th>
                  <th>Track</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {q.data?.items.map((a) => (
                  <tr key={a.id}>
                    <td>
                      {a.parent_name}
                      <small>{a.email}</small>
                    </td>
                    <td>{a.grade}</td>
                    <td>{a.track}</td>
                    <td>
                      <select
                        aria-label={`Status for ${a.parent_name}`}
                        value={a.status}
                        disabled={pending}
                        onChange={(e) => update(a.id, e.target.value)}
                      >
                        {statuses.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>{new Date(a.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="text-link"
                        onClick={() => setSelected(a)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!q.data?.items.length && (
              <p className="state">No applications match these filters.</p>
            )}
          </div>
          <Pager page={page} total={q.data?.total || 0} setPage={setPage} />
        </>
      )}
      {selected && (
        <ApplicationDetails
          application={selected}
          close={() => setSelected(undefined)}
        />
      )}
    </>
  );
}
function Inquiries() {
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const q = useQuery({
    queryKey: ["contacts", page],
    queryFn: () =>
      api<{ items: Contact[]; total: number }>(`/admin/contacts?page=${page}`),
  });
  const m = useMutation({
    mutationFn: (c: Contact) =>
      api(`/admin/contacts/${c.id}`, "PATCH", { resolved: !c.resolved }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["contacts"] });
      client.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorState error={q.error} />;
  return (
    <>
      {m.error && <ErrorState error={m.error} />}
      <div className="inquiries">
        {q.data?.items.map((c) => (
          <article className="soft-panel" key={c.id}>
            <span>
              {c.resolved ? "Resolved" : "Needs a response"} ·{" "}
              {new Date(c.created_at).toLocaleDateString()}
            </span>
            <h3>{c.subject}</h3>
            <p>
              {c.name} · {c.email}
            </p>
            <p className="message-text">{c.message}</p>
            <button
              className="button secondary"
              disabled={m.isPending}
              onClick={() => m.mutate(c)}
            >
              {c.resolved ? "Reopen inquiry" : "Mark resolved"}
            </button>
          </article>
        ))}
      </div>
      {!q.data?.items.length && <p className="state">No inquiries yet.</p>}
      <Pager page={page} total={q.data?.total || 0} setPage={setPage} />
    </>
  );
}
const blank: Challenge = {
  id: 0,
  title: "",
  category: "Logical reasoning",
  difficulty: "Warm-up",
  statement: "",
  hint: "",
  answer: "",
  explanation: "",
  options: [],
  published: true,
};
function Challenges() {
  const client = useQueryClient();
  const [editing, setEditing] = useState<Challenge>();
  const [confirmId, setConfirmId] = useState<number>();
  const q = useQuery({
    queryKey: ["admin-challenges"],
    queryFn: () => api<Challenge[]>("/admin/challenges"),
  });
  const save = useMutation({
    mutationFn: (c: Challenge) =>
      api(
        `/admin/challenges${c.id ? "/" + c.id : ""}`,
        c.id ? "PUT" : "POST",
        c,
      ),
    onSuccess: () => {
      setEditing(undefined);
      client.invalidateQueries({ queryKey: ["admin-challenges"] });
      client.invalidateQueries({ queryKey: ["challenges"] });
      client.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
  const del = useMutation({
    mutationFn: (id: number) => api(`/admin/challenges/${id}`, "DELETE"),
    onSuccess: () => {
      setConfirmId(undefined);
      client.invalidateQueries({ queryKey: ["admin-challenges"] });
      client.invalidateQueries({ queryKey: ["challenges"] });
      client.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    save.mutate({
      ...editing!,
      title: String(f.get("title")),
      category: String(f.get("category")),
      difficulty: String(f.get("difficulty")),
      statement: String(f.get("statement")),
      hint: String(f.get("hint")),
      answer: String(f.get("answer")),
      explanation: String(f.get("explanation")),
      options: String(f.get("options"))
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      published: f.has("published"),
    });
  }
  if (editing)
    return (
      <form className="form-card challenge-editor" onSubmit={submit}>
        <h2>{editing.id ? "Edit challenge" : "New challenge"}</h2>
        {(
          [
            "title",
            "category",
            "difficulty",
            "statement",
            "hint",
            "answer",
            "explanation",
          ] as const
        ).map((k) => (
          <label className="form-field" key={k}>
            {k}
            <textarea
              name={k}
              defaultValue={String(editing[k])}
              required={k !== "hint"}
              rows={k === "statement" || k === "explanation" ? 4 : 1}
            />
          </label>
        ))}
        <label className="form-field">
          Options (one per line; leave empty for short answer)
          <textarea name="options" defaultValue={editing.options.join("\n")} />
        </label>
        <label className="consent">
          <input
            name="published"
            type="checkbox"
            defaultChecked={editing.published}
          />{" "}
          Published
        </label>
        {save.error && <ErrorState error={save.error} />}
        <div className="button-row">
          <button className="button" disabled={save.isPending}>
            Save challenge
          </button>
          <button
            type="button"
            className="button secondary"
            onClick={() => setEditing(undefined)}
          >
            Cancel
          </button>
        </div>
      </form>
    );
  return (
    <>
      <button className="button" onClick={() => setEditing({ ...blank })}>
        Add challenge
      </button>
      {q.isLoading ? (
        <Loading />
      ) : q.error ? (
        <ErrorState error={q.error} />
      ) : (
        <div className="challenge-admin-list">
          {q.data?.map((c) => (
            <article key={c.id}>
              <div>
                <span>
                  {c.category} · {c.published ? "Published" : "Draft"}
                </span>
                <h3>{c.title}</h3>
              </div>
              <div className="button-row">
                <button
                  className="button secondary"
                  onClick={() => setEditing(c)}
                >
                  Edit
                </button>
                <button
                  className="button secondary"
                  onClick={() => setConfirmId(c.id)}
                >
                  Delete
                </button>
                {confirmId === c.id && (
                  <>
                    <span>Delete permanently?</span>
                    <button
                      className="button danger"
                      disabled={del.isPending}
                      onClick={() => del.mutate(c.id)}
                    >
                      Confirm delete
                    </button>
                    <button
                      className="text-link"
                      onClick={() => setConfirmId(undefined)}
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {del.error && <ErrorState error={del.error} />}
    </>
  );
}
function Settings() {
  const client = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => api<Record<string, string>>("/admin/settings"),
  });
  const m = useMutation({
    mutationFn: (v: Record<string, string>) => api("/admin/settings", "PUT", v),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["settings"] });
      client.invalidateQueries({ queryKey: ["admin-settings"] });
    },
  });
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorState error={q.error} />;
  return (
    <form
      className="form-card"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        m.mutate(Object.fromEntries(f) as Record<string, string>);
      }}
    >
      <h2>Public contact information</h2>
      <p>
        Leave unknown details empty. Only these contact settings are public.
      </p>
      {["contact_email", "contact_phone", "contact_location"].map((k) => (
        <label className="form-field" key={k}>
          {k.replace("contact_", "")}
          <input
            name={k}
            type={k === "contact_email" ? "email" : "text"}
            defaultValue={q.data?.[k] || ""}
            maxLength={200}
          />
        </label>
      ))}
      {m.error && <ErrorState error={m.error} />}
      <button className="button" disabled={m.isPending}>
        Save settings
      </button>
      {m.isSuccess && <p role="status">Settings saved.</p>}
    </form>
  );
}

