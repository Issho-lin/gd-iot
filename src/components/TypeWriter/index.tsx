/*
 * @Author: linqibin
 * @Date: 2025-03-04 09:08:44
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-04 09:15:42
 * @Description:
 *
 * Copyright (c) 2025 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import React, { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { ComponentPropsWithoutRef } from 'react'

interface TypeWriterProps {
  text: string
  speed?: number
  onComplete?: () => void
  onTextUpdate?: (text: string) => void
}

const TypeWriter: React.FC<TypeWriterProps> = ({ text, speed = 50, onComplete, onTextUpdate }) => {
  const [displayText, setDisplayText] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        const newText = displayText + text[currentIndex]
        setDisplayText(newText)
        setCurrentIndex((prev) => prev + 1)
        // 每次文本更新时调用回调
        onTextUpdate?.(newText)
      }, speed)

      return () => clearTimeout(timer)
    } else if (onComplete) {
      onComplete()
    }
  }, [currentIndex, text, speed, onComplete, displayText, onTextUpdate])

  useEffect(() => {
    // Reset when text changes
    setDisplayText('')
    setCurrentIndex(0)
  }, [text])

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        code(props: ComponentPropsWithoutRef<'code'> & { inline?: boolean }) {
          const { inline, className, children, ...rest } = props
          const match = /language-(\w+)/.exec(className || '')
          return !inline && match ? (
            <SyntaxHighlighter
              style={vscDarkPlus as any}
              language={match[1]}
              PreTag="div"
              {...rest}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          ) : (
            <code className={className} {...rest}>
              {children}
            </code>
          )
        },
      }}
    >
      {displayText}
    </ReactMarkdown>
  )
}

export default TypeWriter
