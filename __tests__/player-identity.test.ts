import { describe, it, expect, beforeEach } from "vitest"
import { EntityCache, normalize, wordOverlap } from "../lib/ingestion/shared"

describe("normalize", () => {
  it("lowercases and removes apostrophes/dots", () => {
    expect(normalize("D'Arcy Short")).toBe("darcy short")
    expect(normalize("A.B. de Villiers")).toBe("ab de villiers")
  })

  it("collapses whitespace", () => {
    expect(normalize("  Virat   Kohli  ")).toBe("virat kohli")
  })
})

describe("wordOverlap", () => {
  it("returns 1 for identical strings", () => {
    expect(wordOverlap("virat kohli", "virat kohli")).toBe(1)
  })

  it("returns partial overlap correctly", () => {
    expect(wordOverlap("ab de villiers", "abraham de villiers")).toBeCloseTo(2 / 3)
  })

  it("returns 0 for no overlap", () => {
    expect(wordOverlap("virat kohli", "rohit sharma")).toBe(0)
  })
})

describe("EntityCache.resolvePlayerSafe", () => {
  let cache: EntityCache

  beforeEach(() => {
    cache = new EntityCache()
  })

  function registerPlayer(full_name: string, cricsheet_id?: number) {
    const entry = {
      id: `uuid-${full_name.replace(/\s/g, "-")}`,
      slug: full_name.toLowerCase().replace(/\s/g, "-"),
      full_name,
      cricsheet_id,
    }
    cache.registerPlayer(entry)
    return entry
  }

  it("case 1: same cricsheet_id, similar name → match (name variation)", () => {
    registerPlayer("Virat Kohli", 100)
    const { player, conflict } = cache.resolvePlayerSafe("V Kohli", 100)
    expect(conflict).toBeNull()
    expect(player).not.toBeNull()
    expect(player!.full_name).toBe("Virat Kohli")
  })

  it("case 2: same cricsheet_id, completely different name → conflict (id_name_mismatch)", () => {
    registerPlayer("Virat Kohli", 100)
    const { player, conflict } = cache.resolvePlayerSafe("Rohit Sharma", 100)
    expect(player).toBeNull()
    expect(conflict).not.toBeNull()
    expect(conflict!.type).toBe("id_name_mismatch")
    expect(conflict!.incomingName).toBe("Rohit Sharma")
    expect(conflict!.incomingCricsheetId).toBe(100)
    expect(conflict!.existingPlayerName).toBe("Virat Kohli")
  })

  it("case 3: same name, different cricsheet_id → conflict (name_id_mismatch)", () => {
    registerPlayer("David Miller", 200)
    const { player, conflict } = cache.resolvePlayerSafe("David Miller", 999)
    expect(player).toBeNull()
    expect(conflict).not.toBeNull()
    expect(conflict!.type).toBe("name_id_mismatch")
    expect(conflict!.incomingCricsheetId).toBe(999)
    expect(conflict!.existingCricsheetId).toBe(200)
  })

  it("case 4: new cricsheet_id, name exists without cricsheet_id → match (backfill)", () => {
    registerPlayer("Faf du Plessis", undefined)
    const { player, conflict } = cache.resolvePlayerSafe("Faf du Plessis", 300)
    expect(conflict).toBeNull()
    expect(player).not.toBeNull()
    expect(player!.full_name).toBe("Faf du Plessis")
  })

  it("case 5: no cricsheet_id, name exists → match (legacy fallback)", () => {
    registerPlayer("AB de Villiers", 400)
    const { player, conflict } = cache.resolvePlayerSafe("AB de Villiers", undefined)
    expect(conflict).toBeNull()
    expect(player).not.toBeNull()
    expect(player!.full_name).toBe("AB de Villiers")
  })

  it("case 6: unknown player, unknown cricsheet_id → null (new player)", () => {
    registerPlayer("Virat Kohli", 100)
    const { player, conflict } = cache.resolvePlayerSafe("New Player", 9999)
    expect(conflict).toBeNull()
    expect(player).toBeNull()
  })

  it("case 6b: unknown name, no cricsheet_id → null (new player)", () => {
    const { player, conflict } = cache.resolvePlayerSafe("Completely Unknown", undefined)
    expect(conflict).toBeNull()
    expect(player).toBeNull()
  })
})
