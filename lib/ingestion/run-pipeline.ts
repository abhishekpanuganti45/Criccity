/**
 * Full ingestion pipeline orchestrator.
 *
 * Usage:
 *   npx tsx lib/ingestion/run-pipeline.ts ./data/*.json [--dry-run]
 *
 * Runs all phases in order:
 *   1-10: ingest-cricsheet (reference data + matches + deliveries)
 *   12-13: generate-scorecards (batting/bowling entries from deliveries)
 *   16: validate-data (cross-check integrity)
 *   17-19: refresh-all-stats (derived statistics via PL/pgSQL)
 *
 * Each step is a child process so it can be run independently or together.
 */

import { execSync } from "node:child_process"
import * as path from "node:path"

const ROOT = path.resolve(__dirname, "../..")

function run(label: string, script: string, extraArgs: string[] = []) {
  console.log(`\n${"=".repeat(60)}`)
  console.log(`  PIPELINE STEP: ${label}`)
  console.log(`${"=".repeat(60)}\n`)

  const allArgs = ["tsx", script, ...extraArgs]
  const quoted = allArgs.map((a) => (a.includes(" ") ? `"${a}"` : a))
  const cmd = `npx ${quoted.join(" ")}`

  try {
    execSync(cmd, {
      cwd: ROOT,
      stdio: "inherit",
      timeout: 600_000,
    })
  } catch (err) {
    console.error(`\n  PIPELINE STEP FAILED: ${label}`)
    if (label.includes("Validate")) {
      console.error("  (Validation failures are warnings — continuing)")
      return
    }
    throw err
  }
}

function main() {
  const args = process.argv.slice(2)
  const dryRun = args.includes("--dry-run")

  const countryIdx = args.indexOf("--country")
  const country = countryIdx >= 0 ? args[countryIdx + 1] : null
  if (!country) {
    console.error("Error: --country is required.\n")
    console.error("Usage: npx tsx lib/ingestion/run-pipeline.ts --country <country> ./data/*.json [--dry-run]")
    console.error("\nExamples:")
    console.error('  npx tsx lib/ingestion/run-pipeline.ts --country "South Africa" ./data/sa20/*.json')
    console.error('  npx tsx lib/ingestion/run-pipeline.ts --country "India" ./data/ipl/*.json')
    process.exit(1)
  }

  const files = args.filter((a, i) => !a.startsWith("--") && i !== countryIdx + 1)

  if (files.length === 0) {
    console.error("Usage: npx tsx lib/ingestion/run-pipeline.ts --country <country> ./data/*.json [--dry-run]")
    process.exit(1)
  }

  const dryRunArg = dryRun ? ["--dry-run"] : []

  console.log(`\nCricCity Ingestion Pipeline`)
  console.log(`Country: ${country}`)
  console.log(`Files:   ${files.length}`)
  console.log(`Mode:    ${dryRun ? "DRY RUN" : "LIVE"}\n`)

  // Phase 1-10: Ingest reference data + matches + deliveries
  run(
    "Phases 1-10: Ingest Cricsheet Data",
    path.join(ROOT, "lib/ingestion/ingest-cricsheet.ts"),
    ["--country", country, ...files, ...dryRunArg],
  )

  // Phase 12-13: Generate scorecards from deliveries
  run(
    "Phases 12-13: Generate Scorecards",
    path.join(ROOT, "lib/ingestion/generate-scorecards.ts"),
    dryRunArg,
  )

  // Phase 16: Validation
  run(
    "Phase 16: Validate Data",
    path.join(ROOT, "lib/ingestion/validate-data.ts"),
  )

  // Phase 17-19: Refresh all derived statistics
  run(
    "Phases 17-19: Refresh All Stats",
    path.join(ROOT, "lib/ingestion/refresh-all-stats.ts"),
    dryRunArg,
  )

  console.log(`\n${"=".repeat(60)}`)
  console.log("  PIPELINE COMPLETE")
  console.log(`${"=".repeat(60)}\n`)
}

main()
