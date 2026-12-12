"use client"

import { useRouter } from "next/navigation"
import { startTransition, useCallback, useEffect, useState } from "react"

/**
 * Replaces the route once the surrounding transition has been committed.
 *
 * vinext keeps the layout that is on screen when a navigation starts. Navigating
 * inside the transition of a server action therefore drops the layout that the
 * action has just revalidated, so wait until that layout is on screen.
 */
export function useReplaceAfterTransition() {
  const router = useRouter()
  const [target, setTarget] = useState<{ href: string } | null>(null)

  useEffect(() => {
    if (target) router.replace(target.href)
  }, [target, router])

  return useCallback((href: string) => {
    startTransition(() => setTarget({ href }))
  }, [])
}
