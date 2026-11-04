import { Marked } from 'marked'
import { createHighlighter, type Highlighter } from 'shiki'

const THEME = 'github-dark-default'
let hl: Promise<Highlighter> | undefined
const highlighter = () => (hl ??= createHighlighter({ themes: [THEME], langs: ['cpp', 'bash', 'json', 'yaml'] }))

export async function cpp(src: string): Promise<string> {
  return (await highlighter()).codeToHtml(src.trimEnd(), { lang: 'cpp', theme: THEME })
}

export async function md(src: string): Promise<string> {
  const h = await highlighter()
  const marked = new Marked({
    renderer: {
      code({ text, lang }) {
        const l = lang && h.getLoadedLanguages().includes(lang) ? lang : 'text'
        return h.codeToHtml(text, { lang: l, theme: THEME })
      },
    },
  })
  return marked.parse(src) as string
}
