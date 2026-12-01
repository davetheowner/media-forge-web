import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { polar, siteOrigin } from "@/lib/polar"

/** POST /api/billing/portal -> {url} of the Polar customer portal (invoices, payment method, plan). */
export async function POST(req: NextRequest) {
  if (!polar) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 })
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 })
  }

  try {
    const portal = await polar.customerSessions.create({
      external_customer_id: session.user.id,
      return_url: `${siteOrigin(new URL(req.url).origin)}/profile`,
    })
    return NextResponse.json({ url: portal.customer_portal_url })
  } catch (err) {
    console.error("[portal] Polar error:", err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: "No billing account found yet." }, { status: 404 })
  }
}
