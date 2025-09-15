import { marked } from 'marked'
import { useEffect, useState } from 'react'
import cx from 'classnames'
import hljs from 'highlight.js'
import 'highlight.js/styles/idea.css'
import styles from './index.module.less'

const MarkdownTest: React.FC = () => {
  const [html, setHtml] = useState<string>('')

  useEffect(() => {
    fetch('http://localhost:5173/markdown/210922.md')
      .then((res) => res.text())
      .then((res) => {
        console.log(res)
        marked.setOptions({
          renderer: new marked.Renderer(),
          highlight: function (code, language) {
            // const hljs = require('highlight.js')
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
        const _html = marked(res)
        console.log(_html)
        setHtml(_html)
      })
  }, [])

  return (
    <div
      className={cx(styles.markdown, 'markdown-body')}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
export default MarkdownTest
