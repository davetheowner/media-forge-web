import nodemailer from "nodemailer"

const gmailUser = process.env.GMAIL_USER
const gmailPass = process.env.GMAIL_APP_PASSWORD

// Email is enabled only when Gmail credentials are configured
export const emailEnabled = Boolean(gmailUser && gmailPass)

function createTransport() {
  if (!gmailUser || !gmailPass) return null
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  })
}

// Sent through the Google Workspace mailbox in GMAIL_USER (e.g. contact@redforgeagency.com).
// MAIL_FROM may name another address of that mailbox (an alias such as
// support@redforgeagency.com); Gmail replaces an address the mailbox doesn't own.
const FROM_ADDRESS = process.env.MAIL_FROM || gmailUser || "contact@redforgeagency.com"
const FROM = `Media Forge <${FROM_ADDRESS}>`
const REPLY_TO = process.env.MAIL_REPLY_TO || "support@redforgeagency.com"

/**
 * Better Auth builds callback URLs using its internal baseURL (which in preview
 * environments is the v0 runtime URL, not accessible from outside the iframe).
 * This function rewrites the URL's origin to the configured public app URL so
 * that email links always point to the real domain.
 */
function toPublicUrl(url: string): string {
  const publicOrigin =
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null)

  if (!publicOrigin) return url
  try {
    const parsed = new URL(url)
    const base = new URL(publicOrigin)
    parsed.protocol = base.protocol
    parsed.host = base.host
    return parsed.toString()
  } catch {
    return url
  }
}

export async function sendPasswordResetEmail({
  to,
  url,
}: {
  to: string
  url: string
}) {
  const transport = createTransport()
  const publicUrl = toPublicUrl(url)
  if (!transport) {
    console.log("[email] GMAIL credentials not set — skipping password reset email to", to)
    console.log("[email] Reset URL:", publicUrl)
    return
  }

  await transport.sendMail({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: "Reset your Media Forge password",
    html: `
      <div style="font-family: ui-sans-serif, system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background:#0a0a0b; color:#ededed; border-radius:16px;">
        <h1 style="font-size:22px; margin:0 0 8px;">Reset your password</h1>
        <p style="color:#a1a1aa; font-size:14px; line-height:1.6; margin:0 0 24px;">
          We received a request to reset your Media Forge password. Click the button below — this link expires in 1 hour.
        </p>
        <a href="${publicUrl}" style="display:inline-block; background:#ef4444; color:#fff; text-decoration:none; font-weight:600; padding:12px 24px; border-radius:10px; font-size:14px;">
          Reset password
        </a>
        <p style="color:#71717a; font-size:12px; line-height:1.6; margin:24px 0 0;">
          If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  })
}

export async function sendVerificationEmail({
  to,
  url,
}: {
  to: string
  url: string
}) {
  const transport = createTransport()
  const publicUrl = toPublicUrl(url)
  if (!transport) {
    console.log("[email] GMAIL credentials not set — skipping verification email to", to)
    console.log("[email] Verify URL:", publicUrl)
    return
  }

  await transport.sendMail({
    from: FROM,
    replyTo: REPLY_TO,
    to,
    subject: "Verify your Media Forge account",
    html: `
      <div style="font-family: ui-sans-serif, system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background:#0a0a0b; color:#ededed; border-radius:16px;">
        <h1 style="font-size:22px; margin:0 0 8px;">Confirm your email</h1>
        <p style="color:#a1a1aa; font-size:14px; line-height:1.6; margin:0 0 24px;">
          Welcome to Media Forge. Click the button below to verify your email address and activate your account.
        </p>
        <a href="${publicUrl}" style="display:inline-block; background:#ef4444; color:#fff; text-decoration:none; font-weight:600; padding:12px 24px; border-radius:10px; font-size:14px;">
          Verify email
        </a>
        <p style="color:#71717a; font-size:12px; line-height:1.6; margin:24px 0 0;">
          If you didn't create a Media Forge account, you can safely ignore this email.
        </p>
      </div>
    `,
  })
}
