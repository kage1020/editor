// @vitest-environment happy-dom
import { act, cleanup, render, screen } from "@testing-library/react"
import { useState, useTransition } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useReplaceAfterTransition } from "./use-replace-after-transition"

const mocks = vi.hoisted(() => ({ router: { replace: vi.fn() } }))

vi.mock("next/navigation", () => ({ useRouter: () => mocks.router }))

/** Saves like the save button does, under a layout the action re-renders. */
function SavePage() {
  const replaceRoute = useReplaceAfterTransition()
  const [, startTransition] = useTransition()
  const [layout, setLayout] = useState("stale layout")

  const save = () =>
    startTransition(async () => {
      const href = await Promise.resolve("/created")
      startTransition(() => setLayout("fresh layout"))
      replaceRoute(href)
    })

  return (
    <button type="button" onClick={save}>
      {layout}
    </button>
  )
}

const save = () => act(async () => screen.getByRole("button").click())

describe("useReplaceAfterTransition", () => {
  beforeEach(() => {
    mocks.router.replace.mockReset()
  })
  afterEach(cleanup)

  it("navigates only after the revalidated layout is on screen", async () => {
    const layoutsAtNavigation: (string | null)[] = []
    mocks.router.replace.mockImplementation(() =>
      layoutsAtNavigation.push(screen.getByRole("button").textContent),
    )
    render(<SavePage />)

    await save()

    expect(mocks.router.replace).toHaveBeenCalledExactlyOnceWith("/created")
    expect(layoutsAtNavigation).toEqual(["fresh layout"])
  })

  it("navigates again when the same route is saved twice", async () => {
    render(<SavePage />)

    await save()
    await save()

    expect(mocks.router.replace).toHaveBeenCalledTimes(2)
  })
})
