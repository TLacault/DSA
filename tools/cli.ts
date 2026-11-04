// dsa: the course's command line. See the Guide page in the app or `./dsa help`.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findProblem, loadCourse, nextStep, type Problem } from './course.ts'
import { GRADES, loadProgress, localToday, recordAttempt, saveProgress, type Grade } from './progress.ts'

const ROOT = process.env.DSA_ROOT ?? fileURLToPath(new URL('..', import.meta.url))
const COURSE = join(ROOT, 'course')
const PROGRESS = process.env.DSA_PROGRESS ?? join(ROOT, 'progress.json')
const TIMER = process.env.DSA_TIMER ?? join(ROOT, '.dsa-timer')

const USAGE = `usage: ./dsa <command>
  next                  what to do now
  test <id> [--ref]     build and run a problem's tests (--ref: the reference solution)
  start <id>            start the timer on a problem
  done <id> <grade>     record an attempt: ${GRADES.join(' | ')}
  review                reset due problems to their stub so you re-solve from scratch
  check <node>[/name]  lint + layout check a node's animations
  snapshot <node>/<name> [--at 1,4]  PNG frames to look at (in anim/out/)
  render <node>[/name] render animations to MP4 (in anim/out/)
  app                   start the web app`

const fail = (msg: string): never => { console.error(msg); process.exit(2) }
const sh = (cmd: string, args: string[], cwd = ROOT) => spawnSync(cmd, args, { cwd, stdio: 'inherit' }).status ?? 1
const label = (p: Problem) => `${p.id} ${p.title} (${p.role}, ${p.difficulty})`

function problem(query?: string): Problem {
  if (!query) fail(USAGE)
  const r = findProblem(loadCourse(COURSE).problems, query!)
  if ('suggestions' in r) {
    fail(`No problem "${query}".` + (r.suggestions.length ? ` Did you mean: ${r.suggestions.map(label).join(', ')}?` : ''))
  }
  return r as Problem
}

const [cmd, ...args] = process.argv.slice(2)
const course = () => loadCourse(COURSE)
const progress = () => loadProgress(PROGRESS)

switch (cmd) {
  case 'next': {
    const s = nextStep(course(), progress(), localToday())
    if (s.kind === 'review') console.log(`Review due: ${label(s.problem!)}\n  ./dsa review   then re-solve it from a blank file`)
    else if (s.kind === 'learn') console.log(`Learn: ${s.node!.id} ${s.node!.title}\n  Watch the lesson in the app (./dsa app)` + (s.problem ? `, then ./dsa start ${s.problem.id}` : `. No problems yet: ask Claude to run dsa-lesson for ${s.node!.id}.`))
    else if (s.kind === 'solve') console.log(`Solve: ${label(s.problem!)}\n  ./dsa start ${s.problem!.id}`)
    else {
      const next = Object.values(progress().reviews).map((r) => r.due).sort()[0]
      console.log(next ? `All caught up. Next review on ${next}.` : 'Nothing to do.')
    }
    break
  }
  case 'test': {
    const p = problem(args[0])
    const target = `p${p.id}${args.includes('--ref') ? '_ref' : ''}`
    if (!existsSync(join(ROOT, 'build'))) sh('cmake', ['-B', 'build', '-DCMAKE_BUILD_TYPE=Debug'])
    if (sh('cmake', ['--build', 'build', '--target', target]) !== 0) process.exit(1)
    process.exit(sh(join(ROOT, 'build', target), []))
  }
  case 'start': {
    const p = problem(args[0])
    writeFileSync(TIMER, JSON.stringify({ id: p.id, startedAt: Date.now() }))
    console.log(`Timer started on ${label(p)}. Target: 25 min.\n  ${p.url}\n  Edit ${relative(ROOT, join(p.dir, 'solution.cpp'))}, run ./dsa test ${p.id}, then ./dsa done ${p.id} <grade>`)
    break
  }
  case 'done': {
    const grade = args[1] as Grade
    if (!GRADES.includes(grade)) fail(`Grade must be one of: ${GRADES.join(', ')}`)
    const p = problem(args[0])
    const timer = existsSync(TIMER) ? JSON.parse(readFileSync(TIMER, 'utf8')) : null
    const minutes = timer?.id === p.id ? Math.round((Date.now() - timer.startedAt) / 60000) : 0
    const next = recordAttempt(progress(), { problem: p.id, date: localToday(), grade, minutes })
    saveProgress(PROGRESS, next)
    if (timer?.id === p.id) rmSync(TIMER)
    console.log(`Recorded ${p.id}: ${grade}${minutes ? `, ${minutes} min` : ''}. Next review: ${next.reviews[String(p.id)].due}.`)
    break
  }
  case 'review': {
    const c = course(), today = localToday(), p = progress()
    const due = Object.entries(p.reviews).filter(([, r]) => r.due <= today).map(([id]) => c.problems.find((x) => x.id === Number(id))).filter(Boolean) as Problem[]
    if (!due.length) { console.log('No reviews due.'); break }
    for (const prob of due) {
      const file = relative(ROOT, join(prob.dir, 'solution.cpp'))
      const dirty = spawnSync('git', ['status', '--porcelain', '--', file], { cwd: ROOT, encoding: 'utf8' }).stdout.trim()
      if (dirty) { console.log(`skip ${prob.id}: commit or stash your changes to ${file} first`); continue }
      const first = spawnSync('git', ['log', '--diff-filter=A', '--format=%H', '--', file], { cwd: ROOT, encoding: 'utf8' }).stdout.trim().split('\n').at(-1)
      const stub = first && spawnSync('git', ['show', `${first}:${file}`], { cwd: ROOT, encoding: 'utf8' })
      if (!stub || stub.status !== 0) { console.log(`skip ${prob.id}: no committed stub for ${file}`); continue }
      writeFileSync(join(ROOT, file), stub.stdout)
      console.log(`reset ${label(prob)} → ./dsa start ${prob.id}`)
    }
    break
  }
  case 'check': case 'snapshot': case 'render': {
    // HyperFrames checks and snapshots a project's index.html, so each composition is staged
    // as its own throwaway project: kit copied next to it, kit paths rewritten.
    const [nodeQ, name] = (args[0] ?? '').split('/')
    const node = nodeQ === '_kit' ? { id: '_kit' } : course().nodes.find((n) => n.id === nodeQ || n.id.startsWith(`${nodeQ}-`))
    if (!node) fail(`Unknown node "${nodeQ}". Example: ./dsa ${cmd} 02-two-pointers[/concept]`)
    const anim = node!.id === '_kit' ? join(COURSE, '_kit') : join(COURSE, node!.id, 'anim')
    const files = (existsSync(anim) ? readdirSync(anim) : []).filter((f) => f.endsWith('.html') && (!name || f === `${name}.html`))
    if (!files.length) fail(`No animations matching "${args[0]}" in ${relative(ROOT, anim)}`)
    const out = join(anim, 'out')
    mkdirSync(out, { recursive: true })
    for (const f of files) {
      const stage = mkdtempSync(join(tmpdir(), 'dsa-anim-'))
      cpSync(join(COURSE, '_kit'), join(stage, '_kit'), { recursive: true })
      for (const meta of ['hyperframes.json', 'meta.json']) cpSync(join(COURSE, meta), join(stage, meta))
      writeFileSync(join(stage, 'index.html'), readFileSync(join(anim, f), 'utf8').replace(/(\.\.\/)+_kit\//g, '_kit/'))
      const base = f.replace(/\.html$/, '')
      const extra = cmd === 'render' ? ['--output', join(out, `${base}.mp4`)]
        : cmd === 'snapshot' ? ['--output', join(out, `snap-${base}`), ...args.slice(1)] : args.slice(1)
      console.log(`${cmd} ${relative(ROOT, join(anim, f))}`)
      const code = sh('npx', ['--yes', 'hyperframes@0.9.12', cmd, stage, ...extra], stage)
      rmSync(stage, { recursive: true, force: true })
      if (code !== 0) process.exit(code)
    }
    break
  }
  case 'app':
    process.exit(sh('pnpm', ['--dir', join(ROOT, 'app'), 'dev']))
  case 'help': case undefined:
    console.log(USAGE)
    break
  default:
    fail(USAGE)
}
