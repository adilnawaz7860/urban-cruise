"use client";

import { useEffect, useState } from "react";
import { adminGet, adminPatch, adminPost } from "@/lib/admin/api-client";

const errorText = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export default function AdminAccountPage() {
  const [email, setEmail] = useState("");

  useEffect(() => {
    adminGet<{ email: string }>("/api/admin/auth/me").then((res) => setEmail(res.data.email));
  }, []);

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold">My Account</h1>
      <p className="mt-1 text-sm text-muted-foreground">Change the email and password you use to log in.</p>
      <div className="mt-6 space-y-6">
        <EmailCard currentEmail={email} onChanged={setEmail} />
        <PasswordCard />
      </div>
    </div>
  );
}

function EmailCard({ currentEmail, onChanged }: { currentEmail: string; onChanged: (email: string) => void }) {
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function sendCode() {
    return run(async () => {
      const res = await adminPost("/api/admin/auth/change-email", { newEmail, currentPassword: password });
      setCodeSent(true);
      setOtp("");
      setMessage(res.message);
    });
  }

  function confirmCode() {
    return run(async () => {
      const res = await adminPatch<{ email: string }>("/api/admin/auth/change-email", { otp });
      onChanged(res.data.email);
      setCodeSent(false);
      setNewEmail("");
      setPassword("");
      setOtp("");
      setMessage(res.message);
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (codeSent) confirmCode();
        else sendCode();
      }}
      className="space-y-4 rounded-2xl border border-border/60 bg-background p-6"
    >
      <div>
        <h2 className="font-semibold">Change Email</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Current email: <strong className="break-all">{currentEmail || "..."}</strong>
        </p>
      </div>

      {!codeSent ? (
        <>
          <Field label="New email">
            <input type="email" required autoComplete="off" className="admin-input" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
          </Field>
          <Field label="Current password">
            <input type="password" required autoComplete="current-password" className="admin-input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
        </>
      ) : (
        <Field label={`Enter the 6-digit code sent to ${newEmail}`}>
          <input
            required
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="000000"
            className="admin-input text-center text-lg tracking-[0.5em]"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          />
        </Field>
      )}

      <Feedback error={error} message={message} />

      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton busy={busy}>{codeSent ? "Confirm code" : "Send code"}</SubmitButton>
        {codeSent && (
          <>
            <button type="button" disabled={busy} onClick={sendCode} className="text-sm font-medium text-primary disabled:opacity-60">
              Resend code
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setCodeSent(false);
                setError("");
                setMessage("");
              }}
              className="text-sm font-medium text-muted-foreground"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </form>
  );
}

function PasswordCard() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (next !== confirm) {
      setError("The new passwords don't match");
      return;
    }
    setBusy(true);
    try {
      const res = await adminPatch("/api/admin/auth/change-password", { currentPassword: current, newPassword: next });
      setMessage(res.message);
      // The server signs the admin out after a password change
      setTimeout(() => window.location.assign("/admin/login"), 1500);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-border/60 bg-background p-6">
      <div>
        <h2 className="font-semibold">Change Password</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          At least 8 characters, with one capital letter and one number. You will need to log in again.
        </p>
      </div>
      <Field label="Current password">
        <input type="password" required autoComplete="current-password" className="admin-input" value={current} onChange={(e) => setCurrent(e.target.value)} />
      </Field>
      <Field label="New password">
        <input type="password" required minLength={8} autoComplete="new-password" className="admin-input" value={next} onChange={(e) => setNext(e.target.value)} />
      </Field>
      <Field label="Confirm new password">
        <input type="password" required minLength={8} autoComplete="new-password" className="admin-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Field>
      <Feedback error={error} message={message} />
      <SubmitButton busy={busy}>Change password</SubmitButton>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

function Feedback({ error, message }: { error: string; message: string }) {
  if (error) return <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>;
  if (message) return <p role="status" className="text-sm text-green-600">{message}</p>;
  return null;
}

function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
    >
      {busy ? "Please wait..." : children}
    </button>
  );
}
