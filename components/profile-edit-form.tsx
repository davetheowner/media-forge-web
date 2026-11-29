"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Check, ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ProfileEditFormProps {
  initialName: string
  initialUsername: string
  initialBio: string
  initialImage: string
  /** True when the user already has a credential (email+password) account.
   *  False for Google-OAuth-only users who need to SET a password first. */
  hasPassword: boolean
}

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-4 py-3 font-mono text-sm text-ink-emphasis placeholder:text-ink-muted outline-none transition-colors focus:border-brand"

export function ProfileEditForm({ initialName, initialBio, initialImage, initialUsername, hasPassword }: ProfileEditFormProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const [name, setName] = useState(initialName)
  const [bio, setBio] = useState(initialBio)
  const [image, setImage] = useState(initialImage)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Password change
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState<string | null>(null)
  const [pwError, setPwError] = useState<string | null>(null)

  const dirty = name !== initialName || bio !== initialBio || image !== initialImage

  async function saveProfile(payload: Record<string, string>) {
    const res = await fetch("/api/profile/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? "Could not save changes.")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    setSaving(true)
    try {
      await saveProfile({ name, bio, image })
      setSaved(true)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault()
    setPwError(null)
    setPwMsg(null)
    setPwSaving(true)
    try {
      await saveProfile({ currentPassword, newPassword })
      setPwMsg("Password updated.")
      setCurrentPassword("")
      setNewPassword("")
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Could not update password.")
    } finally {
      setPwSaving(false)
    }
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface-raised">
      {/* Collapsible header */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-8 py-5 text-left transition-colors hover:bg-surface"
      >
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-emphasis">Edit profile</h2>
          <p className="mt-0.5 font-mono text-sm text-ink-secondary">
            Update your display name, avatar, and bio.
          </p>
        </div>
        {open ? (
          <ChevronUp className="size-5 shrink-0 text-ink-muted" />
        ) : (
          <ChevronDown className="size-5 shrink-0 text-ink-muted" />
        )}
      </button>

      {open && (
        <div className="border-t border-line px-8 pb-8 pt-6">
          {/* Username — read-only, shown for reference */}
          {initialUsername && (
            <div className="mb-6 flex flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary">Username</span>
              <div className="flex items-center gap-1 rounded-lg border border-line bg-surface/60 px-4 py-3">
                <span className="font-mono text-sm text-ink-muted">@</span>
                <span className="font-mono text-sm text-ink-muted">{initialUsername}</span>
                <span className="ml-auto rounded-md bg-surface-raised px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-ink-muted">
                  Locked
                </span>
              </div>
              <p className="font-mono text-xs text-ink-muted">
                Username cannot be changed after account creation.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="p-image" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                Avatar URL
              </label>
              <input
                id="p-image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="p-name" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                Display name
              </label>
              <input
                id="p-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="p-bio" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                Bio
              </label>
              <textarea
                id="p-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell the community what you're building."
                rows={3}
                maxLength={280}
                className={`${inputClass} resize-none`}
              />
              <p className="text-right font-mono text-xs text-ink-muted">{bio.length}/280</p>
            </div>

            {error && (
              <p role="alert" className="font-mono text-sm text-brand">
                {error}
              </p>
            )}

            <div className="flex items-center gap-3">
              <Button
                type="submit"
                disabled={saving || !dirty}
                className="h-11 gap-2 bg-ink-emphasis px-6 font-mono text-sm font-medium text-background hover:bg-ink-emphasis/90"
              >
                {saving ? <Loader2 className="size-4 animate-spin" /> : saved ? <Check className="size-4" /> : null}
                {saving ? "Saving..." : saved ? "Saved" : "Save changes"}
              </Button>
            </div>
          </form>

          <form onSubmit={handlePasswordChange} className="mt-8 flex flex-col gap-5 border-t border-line pt-8">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-emphasis">
                {hasPassword ? "Change password" : "Set password"}
              </h3>
              {!hasPassword && (
                <p className="mt-1 font-mono text-xs text-ink-secondary">
                  Your account was created via Google. You can add a password to also sign in with email.
                </p>
              )}
            </div>

            {/* Current password — only shown when the user already has one */}
            {hasPassword && (
              <div className="flex flex-col gap-2">
                <label htmlFor="cur-pw" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                  Current password
                </label>
                <input
                  id="cur-pw"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className={inputClass}
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label htmlFor="new-pw" className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                {hasPassword ? "New password" : "Password"}
              </label>
              <input
                id="new-pw"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className={inputClass}
              />
            </div>

            {pwError && (
              <p role="alert" className="font-mono text-sm text-brand">
                {pwError}
              </p>
            )}
            {pwMsg && <p className="font-mono text-sm text-ink-emphasis">{pwMsg}</p>}

            <div>
              <Button
                type="submit"
                disabled={pwSaving || (hasPassword && !currentPassword) || !newPassword}
                className="h-11 gap-2 bg-surface px-6 font-mono text-sm font-medium text-ink-emphasis ring-1 ring-line hover:bg-surface-raised"
              >
                {pwSaving ? <Loader2 className="size-4 animate-spin" /> : null}
                {pwSaving ? "Saving..." : hasPassword ? "Update password" : "Set password"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
