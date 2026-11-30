import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { INSTALLER_KEY, downloadsEnabled, signDownloadUrl } from "@/lib/downloads"

/**
 * POST /api/download
 * Signed-in users get a 5-minute link to the installer, served by the download
 * worker from the private R2 bucket. A shared link stops working after 5 minutes.
 */
export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Please sign in to download." }, { status: 401 })
  }

  if (!downloadsEnabled) {
    return NextResponse.json(
      { ok: false, error: "Download is temporarily unavailable. Please try again later." },
      { status: 503 },
    )
  }

  const url = signDownloadUrl(INSTALLER_KEY, 300)
  console.info("[download] installer link issued", { userId: session.user.id })
  return NextResponse.json({ ok: true, url })
}
