/* eslint-disable react/no-array-index-key */
/*
 * @Author: linqibin
 * @Date: 2023-03-28 18:21:50
 * @LastEditors: liuyue
 * @LastEditTime: 2024-04-22 17:39:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import userIcon from '@/assets/img/chat/user.png'
import robotIcon from '@/assets/img/chat/robot.png'
import styles from './index.module.less'
import { Input, Tooltip, message } from 'antd'
import ReactMarkdown from 'react-markdown'
import { Prism as Highlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import Loading from './loading'
import LeftTree from './left'
import { Button, FuncButton, Icon, Title } from '@components'
import { ChatApi } from '@/api/devlop'
import cx from 'classnames'
import SubmitModal from './submitModal'
import { handleCopyValue } from '@/utils/copy'
import { useTranslation } from 'react-i18next'
interface IData {
  role: 'user' | 'robot'
  msg: string
  loading?: boolean
}
const ChatGpt: React.FC = () => {
  const { t } = useTranslation('develop')
  //   父级id
  const [roleInfo, setRoleInfo] = useState<any>('')
  const [typeCode, setTypeCode] = useState<any>('')
  const [data, setData] = useState<IData[]>([
    {
      role: 'robot',
      msg: t('$欢迎！$'),
      loading: false,
    },
  ])
  const [qs, setQs] = useState<string>('')
  const listRef = useRef<HTMLUListElement>(null)
  const scrollToBottom = () => {
    setTimeout(() => {
      listRef.current?.scrollTo({
        top: listRef.current.scrollHeight,
      })
    }, 100)
  }
  const [isOk, setIsOk] = useState(true)
  const [sessionId, setSessionId] = useState()
  const [copyIdx, setCopyIdx] = useState()
  const [upvoteIdxAry, setUpvoteIdxAry] = useState<any>([])
  const [chatMessageList, setChatMessageList] = useState([])
  const [submitIdxAry, setSubmitIdxAry] = useState<any>([])
  const [submitModalShow, setSubmitModalShow] = useState<any>(false)
  const [submitInfo, setSubmitInfo] = useState<any>({})
  const chatId = useRef<string>() //sessionId

  const handleResetChat = useCallback(() => {
    setIsOk(true)
    setQs('')
    setData([
      {
        role: 'robot',
        msg: t('$欢迎！$'),
        loading: false,
      },
    ])
    setCopyIdx(undefined)
    setUpvoteIdxAry([])
    setSubmitIdxAry([])
    if (!sessionId) {
      return
    }
    ChatApi.delAiChat({
      sessionId: sessionId,
    })
    setSessionId(undefined)
    chatId.current = undefined
  }, [sessionId])

  // 切换角色
  const onRoleSelect = useCallback(
    (info: any) => {
      if (!info?.id) {
        return
      }
      setRoleInfo(info)
      setTypeCode(info.typeCode)
      handleResetChat()
    },
    [handleResetChat],
  )
  const handleSendMsg = useCallback(
    async (param: { v: string; id: any }) => {
      try {
        if (!roleInfo?.id) {
          message.info(t('$请先选择开发者角色哦~$'))
          return
        }
        if (!isOk) {
          // message.info('请先等待上一个问题的答案哦~')
          return
        }
        if (data?.length > 20) {
          message.info(t('$最多进行10轮对话，请清除对话重新提问。$'))
          return
        }
        if (!param?.v) {
          message.info(t('$请输入你的问题哦~$'))
          return
        }
        setIsOk(false)
        setQs('')
        setData((pre) => [
          ...pre,
          {
            role: 'user',
            msg: param?.v,
          },
          {
            role: 'robot',
            msg: '',
            loading: true,
          },
        ])
        scrollToBottom()
        const res: any = await ChatApi.setAiChat({
          roleId: roleInfo?.id,
          content: param?.v,
          sessionId: param?.id,
        })
        if (res.code === 200) {
          setSessionId(res?.data?.sessionId)
          chatId.current = res?.data?.sessionId
          setChatMessageList(res?.data?.chatMessageList || [])
          setIsOk(true)
          setData((pre) => {
            pre[pre.length - 1].msg = res?.data?.context
            pre[pre.length - 1].loading = false
            return [...pre]
          })
          scrollToBottom()
        } else {
          setIsOk(true)
          setData((pre) => {
            pre[pre.length - 1].msg = res.message
            pre[pre.length - 1].loading = false
            return [...pre]
          })
          scrollToBottom()
        }
      } catch (error) {}
    },
    [data?.length, isOk, roleInfo?.id],
  )

  //复制功能
  const onCopyValue = useCallback((info: { v: any; idx: any }) => {
    handleCopyValue(info?.v)
      .then(() => {
        message.success(t('$复制成功$'))
        setCopyIdx(info?.idx)
        setTimeout(() => {
          setCopyIdx(undefined)
        }, 5000)
      })
      .catch(() => {
        message.success(t('$复制失败，请手动复制$'))
      })
  }, [])
  const onUpvoteValue = useCallback(
    async (info: { v: any; idx: any }) => {
      if (!sessionId || !roleInfo?.id) return
      const res: any = await ChatApi.addChat({
        roleId: roleInfo?.id,
        roleName: roleInfo?.roleName,
        sessionId: sessionId,
        chatMessageList: chatMessageList.slice(0, info?.idx + 1),
      })
      if (res.code === 200) {
        // message.success('点赞成功')
        setUpvoteIdxAry((pre: any[]) => {
          pre[pre.length] = info?.idx
          return [...pre]
        })
      }
    },
    [chatMessageList, roleInfo?.id, roleInfo?.roleName, sessionId],
  )
  const onSubmitValue = useCallback(
    (info: { v: any; idx: any }) => {
      if (!sessionId || !roleInfo?.id) return
      setSubmitModalShow(true)
      setSubmitInfo(info)
    },
    [roleInfo?.id, sessionId],
  )
  const onSubmitModalCancel = useCallback(() => {
    setSubmitModalShow(false)
  }, [])
  const onSubmitModalFinish = useCallback(() => {
    setSubmitModalShow(false)
    setSubmitIdxAry((pre: any[]) => {
      pre[pre.length] = submitInfo?.idx
      return [...pre]
    })
  }, [submitInfo?.idx])
  useEffect(() => {
    return () => {
      console.log(chatId.current)
      if (!chatId.current) return
      ChatApi.delAiChat({
        sessionId: chatId.current,
      })
    }
  }, [])
  return (
    <div className={styles['layout-with-left']}>
      <div className={styles.left}>
        <LeftTree onChange={onRoleSelect} isOk={isOk} />
      </div>
      <div className={styles.chat}>
        <div className={styles.container}>
          <Title>
            <FuncButton
              code={['resetChat']}
              render={{
                resetChat: (
                  <Button
                    type="primary"
                    className={styles.reset}
                    icon="clear"
                    onClick={() => {
                      handleResetChat()
                      message.success(t('$清除成功$'))
                    }}
                    disabled={!sessionId}
                  >
                    {t('$清除对话$')}
                  </Button>
                ),
              }}
            />
          </Title>

          <ul ref={listRef} className={styles.list}>
            {data.map((item, idx) => {
              if (item.role === 'user') {
                return (
                  <li key={idx} className={styles.user}>
                    <div className={styles.msg}>{item.msg}</div>
                    <div className={styles.icon}>
                      <img src={userIcon} alt="" />
                    </div>
                  </li>
                )
              }
              return (
                <li key={idx} className={styles.robot}>
                  <div className={styles.msg}>
                    {item.loading ? (
                      <Loading />
                    ) : (
                      <div>
                        <ReactMarkdown
                          components={{
                            code({ inline, className, children, ...props }) {
                              if (!inline) {
                                return (
                                  <div className={styles.codeContent}>
                                    <Highlighter
                                      showLineNumbers={true}
                                      // @ts-ignore
                                      style={vscDarkPlus}
                                      PreTag="div"
                                      language="js"
                                      {...props}
                                    >
                                      {String(children).replace(/\n$/, '')}
                                    </Highlighter>
                                    <div className={styles.iconList}>
                                      <FuncButton
                                        code={
                                          ['ENCODE', 'DECODE'].includes(typeCode)
                                            ? ['submit', 'copy']
                                            : ['copy']
                                        }
                                        render={{
                                          copy: (
                                            <div>
                                              {copyIdx === idx && (
                                                <Tooltip
                                                  title={t('$复制成功$')}
                                                  placement={'top'}
                                                  color="#579cf9"
                                                >
                                                  <div className={styles.iconInfo}>
                                                    <Icon
                                                      name="confirm"
                                                      size={16}
                                                      color={'#5A9DF9'}
                                                    />
                                                  </div>
                                                </Tooltip>
                                              )}
                                              {copyIdx !== idx && (
                                                <Tooltip
                                                  title={t('$复制$')}
                                                  placement={'top'}
                                                  color="#579cf9"
                                                >
                                                  <div className={styles.iconInfo}>
                                                    <Icon
                                                      name="copy"
                                                      size={16}
                                                      onClick={() =>
                                                        onCopyValue({
                                                          v: String(children).replace(/\n$/, ''),
                                                          idx,
                                                        })
                                                      }
                                                    />
                                                  </div>
                                                </Tooltip>
                                              )}
                                            </div>
                                          ),
                                          submit: (
                                            <div>
                                              {submitIdxAry?.includes(idx) && (
                                                <Tooltip
                                                  title={t('$插件已部署完成$')}
                                                  placement={'top'}
                                                  color="#579cf9"
                                                >
                                                  <div className={styles.iconInfo}>
                                                    <Icon
                                                      name="AIsubmit_sel"
                                                      size={16}
                                                      color={'#5A9DF9'}
                                                    />
                                                  </div>
                                                </Tooltip>
                                              )}
                                              {!submitIdxAry?.includes(idx) && (
                                                <Tooltip
                                                  title={t('$插件部署$')}
                                                  placement={'top'}
                                                  color="#579cf9"
                                                >
                                                  <div className={styles.iconInfo}>
                                                    <Icon
                                                      name="AIsubmit"
                                                      size={16}
                                                      onClick={() =>
                                                        onSubmitValue({
                                                          v: String(children).replace(/\n$/, ''),
                                                          idx,
                                                        })
                                                      }
                                                    />
                                                  </div>
                                                </Tooltip>
                                              )}
                                            </div>
                                          ),
                                        }}
                                      />
                                    </div>
                                  </div>
                                )
                              }
                              return (
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              )
                            },
                          }}
                        >
                          {item.msg}
                        </ReactMarkdown>

                        {idx !== 0 && (
                          <div className={styles.iconList}>
                            <FuncButton
                              code={['upvote']}
                              render={{
                                upvote: (
                                  <div>
                                    {upvoteIdxAry?.includes(idx) && (
                                      <Tooltip
                                        title={t('$点赞成功$')}
                                        placement={'top'}
                                        color="#579cf9"
                                      >
                                        <div className={styles.iconInfo}>
                                          <Icon name="upvote_sel" size={16} color={'#5A9DF9'} />
                                        </div>
                                      </Tooltip>
                                    )}
                                    {!upvoteIdxAry?.includes(idx) && (
                                      <Tooltip
                                        title={t('$点赞$')}
                                        placement={'top'}
                                        color="#579cf9"
                                      >
                                        <div className={styles.iconInfo}>
                                          <Icon
                                            name="upvote"
                                            size={16}
                                            onClick={() =>
                                              onUpvoteValue({
                                                v: item.msg,
                                                idx,
                                              })
                                            }
                                          />
                                        </div>
                                      </Tooltip>
                                    )}
                                  </div>
                                ),
                              }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className={styles.icon}>
                    <img src={robotIcon} alt="" />
                  </div>
                </li>
              )
            })}
          </ul>

          <SubmitModal
            visible={submitModalShow}
            onCancel={onSubmitModalCancel}
            onFinish={onSubmitModalFinish}
            typeCode={typeCode}
            code={submitInfo?.v}
          />

          <div
            className={cx(styles.input, {
              [styles.disabled]: !isOk,
            })}
          >
            <Input.TextArea
              rows={3}
              placeholder={t('$请参考角色定义输入内容$')}
              value={qs}
              onChange={(e) => setQs(e.target.value)}
              disabled={!isOk}
            />

            <FuncButton
              code={['submitChat']}
              render={{
                submitChat: (
                  <Button
                    type="primary"
                    onClick={() =>
                      handleSendMsg({
                        v: qs,
                        id: sessionId,
                      })
                    }
                    className={styles.send}
                  />
                ),
              }}
            />
          </div>
        </div>

        <div className={styles.instruction}>
          <div className={styles.item}>
            <div className={styles.title}>{t('$使用指引$')}</div>
            <div className={styles.content}>
              {t('$1、用户需先选择角色才可进行对话。$')}
              <br />
              {t('$2、用户同一时间只能使用一个角色，切换角色会导致上一个角色的自动退出。$')}
              <br />
              {t('$3、对话轮数最多支持10轮。$')}
              <br />
              {t(
                '$4、第一次对话会将角色补充内容加上，跟输入的内容一起返回给GPT，后续的对话微调内容不会带上角色补充，除非进行下一轮对话。$',
              )}
            </div>
          </div>
          <div className={styles.item}>
            <div className={styles.title}>{t('$角色定义$')}</div>
            <div className={styles.content}>
              <Input.TextArea value={roleInfo?.roleDefinition || '--'} readOnly />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export default ChatGpt
