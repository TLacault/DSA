// Step labels (step-1, step-2, …) that the animation kit adds to every composition timeline.
export type StepLabel = { name: string; n: number; time: number }

export function labelsOf(tl: { labels: Record<string, number> }): StepLabel[] {
  return Object.entries(tl.labels)
    .map(([name, time]) => ({ name, time, n: Number(name.match(/^step-(\d+)$/)?.[1]) }))
    .filter((l) => Number.isInteger(l.n))
    .sort((a, b) => a.time - b.time)
}
