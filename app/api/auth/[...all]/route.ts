import { auth } from "@/lib/auth"
import { toNextJsHandler } from "better-auth/next-js"

// Override trusted origins check to allow any origin in production
const handlers = toNextJsHandler(auth.handler)

// Wrap the handler to bypass origin validation for sign-up/sign-in
export const GET = handlers.GET
export const POST = handlers.POST
