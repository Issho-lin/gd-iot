import { marked } from 'marked'
import { useEffect, useState } from 'react'
import cx from 'classnames'
import hljs from 'highlight.js'
import 'highlight.js/styles/idea.css'
import styles from './index.module.less'

interface MarkdownProps {
  text?: string
  onLinkClick?: (eventId: string) => void
}

const Markdown: React.FC<MarkdownProps> = ({ text, onLinkClick }) => {
  const [html, setHtml] = useState<string>('')

  useEffect(() => {
    if (!text) {
      return
    }
    marked.setOptions({
      renderer: new marked.Renderer(),
      highlight: function (code, language) {
        const validLanguage = hljs.getLanguage(language) ? language : 'plaintext'
        return hljs.highlight(validLanguage, code).value
      },
      pedantic: false,
      gfm: true,
      breaks: true,
      sanitize: false,
      smartypants: false,
      xhtml: false,
    })
    const _html = marked(text)
    setHtml(_html)
  }, [text])

  // 处理链接点击事件
  const handleClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    if (target.tagName === 'A') {
      const eventId = target.getAttribute('data-event-id')
      if (eventId) {
        e.preventDefault()
        onLinkClick?.(eventId)
      }
    }
  }

  return (
    <div
      className={cx(styles.markdown, 'markdown-body')}
      dangerouslySetInnerHTML={{ __html: html }}
      onClick={handleClick}
    />
  )
}
export default Markdown
