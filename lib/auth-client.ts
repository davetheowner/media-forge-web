"use client"

import { createAuthClient } from "better-auth/react"

let authClientInstance: ReturnType<typeof createAuthClient> | null = null

function getAuthClient() {
  if (!authClientInstance && typeof window !== "undefined") {
    authClientInstance = createAuthClient({
      baseURL: window.location.origin,
    })
  }
  return authClientInstance
}

export const authClient = {
  signIn: new Proxy({}, {
    get: (_, prop) => {
      const client = getAuthClient()
      return client && Reflect.get(client.signIn, prop)
    },
  }),
  signUp: new Proxy({}, {
    get: (_, prop) => {
      const client = getAuthClient()
      return client && Reflect.get(client.signUp, prop)
    },
  }),
  signOut: async () => {
    const client = getAuthClient()
    return client?.signOut?.()
  },
  sendVerificationEmail: async (args: { email: string; callbackURL?: string }) => {
    const client = getAuthClient()
    return client?.sendVerificationEmail?.(args)
  },
  // Better Auth v1.6: the endpoint is /request-password-reset, which the
  // client exposes as `requestPasswordReset` (camelCase of the path segment).
  // The old `forgetPassword` alias simply didn't exist → 404.
  forgetPassword: async (args: { email: string; redirectTo: string }) => {
    const client = getAuthClient()
    return (client as any)?.requestPasswordReset?.(args)
  },
  resetPassword: async (args: { newPassword: string; token: string }) => {
    const client = getAuthClient()
    return (client as any)?.resetPassword?.(args)
  },
  setPassword: async (args: { newPassword: string }) => {
    const client = getAuthClient()
    return (client as any)?.setPassword?.(args)
  },
}

export function useSession() {
  const client = getAuthClient()
  if (!client) {
    return { data: null, isPending: false }
  }
  return client.useSession()
}
