"use server"

import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { redeemKey } from "@/lib/access-keys"
import { getPlan } from "@/lib/plans"

export async function redeemAccessKey(
  code: string,
): Promise<{ ok: true; planName: string; expiresOn: string | null } | { ok: false; error: string }> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return { ok: false, error: "Sign in to redeem a key." }

  try {
    const res = await redeemKey(session.user.id, code)
    if (!res.ok) return res
    revalidatePath("/profile")
    revalidatePath("/")
    return {
      ok: true,
      planName: getPlan(res.plan)?.name ?? res.plan,
      expiresOn: res.expiresAt
        ? res.expiresAt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
        : null,
    }
  } catch (err) {
    console.error("[keys] redeem failed:", err instanceof Error ? err.message : String(err))
    return { ok: false, error: "Something went wrong. Please try again." }
  }
}
