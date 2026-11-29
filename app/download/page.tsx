import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { DownloadClient } from "./download-client"

export const metadata = {
  title: "Download — Media Forge",
  description: "Download the Media Forge desktop application.",
}

export default async function DownloadPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    redirect("/sign-in?redirect=/download")
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-32">
      <DownloadClient userName={session.user.name ?? "there"} />
    </main>
  )
}
