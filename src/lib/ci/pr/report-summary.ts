import type {SummaryJson} from '../../../types/index.js'

type SummaryStats = {
  passed: number
  failed: number
  flaky: number
  retried: number
  skipped: number
  total: number
}

const cellWidth = 10
const contentWidth = cellWidth - 2

function renderRow(values: string[]): string {
  const lines: string[] = []
  const longest = Math.max(...values.map((value) => value.length))

  for (let offset = 0; offset < longest; offset += contentWidth) {
    const cells = values.map((value) => {
      const chunk = value.slice(offset, offset + contentWidth)
      const left = Math.floor((cellWidth - chunk.length) / 2)
      return (' '.repeat(left) + chunk).padEnd(cellWidth)
    })
    lines.push(`  |${cells.join('|')}|`)
  }

  return lines.join('\n')
}

export class ReportSummary {
  private readonly flakyWarningStatus: boolean
  private readonly summaryData: SummaryJson
  private _testStats?: SummaryStats
  private _status?: string
  private _table?: string

  constructor(summaryData: SummaryJson, flakyWarningStatus: boolean) {
    this.summaryData = summaryData
    this.flakyWarningStatus = flakyWarningStatus
  }

  table() {
    if (this._table) return this._table

    const stats = this.testStats()
    const headings = Object.keys(stats)
    const divider = '-'.repeat(cellWidth)
    const border = `  +${headings.map(() => divider).join('+')}+`

    this._table = [
      '```markdown',
      border,
      renderRow(headings),
      border,
      renderRow(Object.values(stats).map(String)),
      border,
      '```',
    ].join('\n')
    return this._table
  }

  status() {
    if (this._status) return this._status

    const data = this.summaryData
    const stats = this.testStats()
    const hasFlaky = stats.flaky > 0
    const hasRetried = stats.retried > 0

    if (data.status === 'passed') {
      this._status = this.flakyWarningStatus && (hasFlaky || hasRetried) ? '❗' : '✅'
    } else {
      this._status = '❌'
    }

    return this._status
  }

  private testStats(): SummaryStats {
    if (this._testStats) return this._testStats

    const data = this.summaryData
    this._testStats = {
      passed: data.stats.passed ?? 0,
      failed: (data.stats.failed ?? 0) + (data.stats.broken ?? 0),
      flaky: data.stats.flaky ?? 0,
      retried: data.stats.retries ?? 0,
      skipped: data.stats.skipped ?? 0,
      total: data.stats.total ?? 0,
    }
    return this._testStats
  }
}
