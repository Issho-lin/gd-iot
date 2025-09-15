import { Input } from 'antd'
import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import styles from './aiChat.module.less'
import closeIcon from '@/assets/img/chat/close.png'
import sendIcon from '@/assets/img/chat/send2.png'
import { Button } from '@components'
import cx from 'classnames'
import aiIcon from '@/assets/img/chat/ai.png'
import userIcon from '@/assets/img/chat/user.png'
import { useUserStore } from '@store/user'
import TypeWriter from '@/components/TypeWriter'
import ThinkingDots from '@/components/ThinkingDots'
import { Ai } from '@api'
import Dragm from '@/components/dragm'
import type { Components } from 'react-markdown'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { ComponentPropsWithoutRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cancelRequest } from '@/api/request'

interface Message {
  content: string
  type: 'user' | 'ai'
  timestamp: number
  isTyping?: boolean
  isThinking?: boolean
}

const markdownComponents: Components = {
  code(props: ComponentPropsWithoutRef<'code'> & { inline?: boolean }) {
    const { inline, className, children, ...rest } = props
    const match = /language-(\w+)/.exec(className || '')
    return !inline && match ? (
      <SyntaxHighlighter style={vscDarkPlus as any} language={match[1]} PreTag="div" {...rest}>
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    ) : (
      <code className={className} {...rest}>
        {children}
      </code>
    )
  },
}

const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={markdownComponents}
    >
      {content}
    </ReactMarkdown>
  )
}

const AiChat: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { t } = useTranslation('layouts')
  const userInfo = useUserStore((state) => state.userInfo)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const sessionId = useRef<string | null>(null)
  const init = useRef<boolean>(false)

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  useEffect(() => {
    if (init.current) return
    init.current = true
    const aiMessage: Message = {
      content: t('$AI助手欢迎语$'),
      type: 'ai',
      timestamp: Date.now(),
      isTyping: true,
      isThinking: false,
    }
    setMessages((prev) => [...prev, aiMessage])
  }, [t])

  const userAvatar = useMemo(() => {
    return userInfo?.headPhoto ? userInfo.imagePath + userInfo.headPhoto : userIcon
  }, [userInfo])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const onSend = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      content: inputValue,
      type: 'user',
      timestamp: Date.now(),
    }

    const thinkingMessage: Message = {
      content: '',
      type: 'ai',
      timestamp: Date.now() + 1,
      isThinking: true,
    }

    setMessages((prev) => [...prev, userMessage, thinkingMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await Ai.aiConverseApi({
        sessionId: sessionId.current,
        question: inputValue,
      })

      sessionId.current = response.data.session_id

      setMessages((prev) => {
        const filtered = prev.filter((msg) => !msg.isThinking)
        return [
          ...filtered,
          {
            content: response.data.answer as string,
            type: 'ai',
            timestamp: Date.now(),
            isTyping: true,
          },
        ]
      })
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages((prev) => prev.filter((msg) => !msg.isThinking))
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  const handleTypeWriterComplete = (messageTimestamp: number) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.timestamp === messageTimestamp ? { ...msg, isTyping: false } : msg)),
    )
  }

  const modalDom = useRef<HTMLDivElement>(null)

  const onUpdateTransform = useCallback((ts: string) => {
    if (!modalDom.current) {
      return
    }
    modalDom.current.style.transform = ts
  }, [])

  const onStop = () => {
    setIsLoading(false)
    cancelRequest('cancelAiConverseApi')
  }

  return (
    <div className={styles.chat_modal} ref={modalDom}>
      <Dragm updateTransform={onUpdateTransform}>
        <div className={styles.chat_modal_header}>
          <img
            src={closeIcon}
            alt={t('$关闭按钮$')}
            className={styles.chat_modal_header_close}
            onClick={onClose}
          />
        </div>
      </Dragm>
      <div className={styles.chat_modal_content}>
        <div className={styles.messages_container}>
          {messages.map((message) => (
            <div
              key={message.timestamp}
              className={cx(
                styles.message,
                message.type === 'user' ? styles.user_message : styles.ai_message,
              )}
            >
              {message.type === 'ai' && (
                <div className={styles.avatar}>
                  <img src={aiIcon} alt={t('$AI头像$')} />
                </div>
              )}
              <div className={styles.message_content}>
                {message.type === 'ai' && message.isThinking ? (
                  <ThinkingDots />
                ) : message.type === 'ai' && message.isTyping ? (
                  <TypeWriter
                    text={message.content}
                    speed={50}
                    onComplete={() => handleTypeWriterComplete(message.timestamp)}
                    onTextUpdate={scrollToBottom}
                  />
                ) : (
                  <MarkdownContent content={message.content} />
                )}
              </div>
              {message.type === 'user' && (
                <div className={styles.avatar}>
                  <img src={userAvatar} alt={t('$用户头像$')} />
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className={styles.chat_modal_footer}>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={t('$请输入您的问题$')}
          disabled={isLoading}
          onKeyDown={handleKeyPress}
          suffix={
            isLoading ? (
              <div className={styles.loading_button} title="停止思考" onClick={onStop} />
            ) : (
              <Button
                className={styles.chat_modal_footer_send}
                shape="circle"
                onClick={onSend}
                disabled={isLoading}
                icon={<img src={sendIcon} />}
              />
            )
          }
          style={{ height: 52, borderRadius: 26, borderColor: '#D6E0F9' }}
        />
      </div>
    </div>
  )
}

export default AiChat
