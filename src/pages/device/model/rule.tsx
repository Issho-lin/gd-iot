/*
 * @Author: linqibin
 * @Date: 2025-03-12 16:01:22
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-26 16:43:49
 * @Description:
 *
 * Copyright (c) 2025 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { CodeEditor } from '@components'
import { Button, Col, Drawer, Form, Input, message, Row, Space, Tree } from 'antd'
import styles from './rule.module.less'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ElPropertyType } from '@/api/common'
import type { ResFunctionTree } from '@/api/device/model'
import { evalRule, getFunctionTree } from '@/api/device/model'
import { useTranslation } from 'react-i18next'
import SpecsItem from '@/pages/engine/scene/specsItem'
import dayjs from 'dayjs'

interface IProps {
  open: boolean
  propertyList: Options<ElPropertyType>[]
  onCancel: () => void
  onSave: (script: string) => void
  defaultScript?: string
  isView?: boolean
  curidentifier?: string
}

const Rule: React.FC<IProps> = ({
  open,
  onCancel,
  propertyList,
  onSave,
  defaultScript,
  isView,
  curidentifier,
}) => {
  const { i18n } = useTranslation()
  const [code, setCode] = useState(`function calc() {

}`)
  const [logs, setLogs] = useState<
    {
      input: any
      output: any
      message: string
      time: string
      code: number
    }[]
  >([])

  const [functionTree, setFunctionTree] = useState<ResFunctionTree[]>([])

  useEffect(() => {
    getFunctionTree().then((res) => {
      console.log(res.data)
      if (res.code === 200) {
        setFunctionTree(res.data)
      }
    })
  }, [])

  const [searchValue, setSearchValue] = useState('')

  const getTreeData = useCallback<any>(
    (data: ResFunctionTree[], pid = 1) => {
      return data.map((item) => ({
        key: `${pid}_${item.order}`,
        title: i18n.language === 'zh_CN' ? item.cnName : item.enName,
        isLeaf: !item.subNodes?.length,
        desc: i18n.language === 'zh_CN' ? item.cnDesc : item.enDesc,
        extra: item,
        children: getTreeData(item.subNodes || [], `${pid}_${item.order}`),
      }))
    },
    [i18n.language],
  )

  const getPropertyTree = useCallback<any>((data: Options<ElPropertyType>[]) => {
    return data.map((item) => ({
      key: `${item.value}`,
      title: item.label,
      isLeaf: !item.children?.length,
      extra: item,
      type: 'property',
      children: getPropertyTree(item.children || []),
    }))
  }, [])

  const treeData = useMemo(() => {
    return [
      {
        key: 'property',
        title: '属性',
        children: getPropertyTree(propertyList?.filter((item) => item.value !== curidentifier)),
      },
      ...getTreeData(functionTree),
    ]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyList, functionTree])

  const [expandedKeys, setExpandedKeys] = useState<string[]>([])
  const [selectedKeys, setSelectedKeys] = useState<string[]>([])
  const [desc, setDesc] = useState('')

  // const [isFocused, setIsFocused] = useState(false)
  const [cursorPosition, setCursorPosition] = useState<number>(0)

  const codeEditor = useRef<any>(null)

  const onSelectTreeNode = (_keys: any, info: any) => {
    if (isView) return
    const { node } = info
    if (!node.isLeaf) {
      setExpandedKeys((pre) => {
        if (pre.includes(node.key)) {
          return pre.filter((key) => key !== node.key)
        }
        return [...pre, node.key]
      })
    } else {
      setSelectedKeys([node.key])
      setDesc(node.desc)
      const insertCode =
        node.type === 'property' ? `thing.recentProperty('${node.key}');` : node.extra.content

      console.log(cursorPosition)
      if (cursorPosition > 0) {
        const beforeText = code.slice(0, cursorPosition)
        const afterText = code.slice(cursorPosition)
        setCode(`${beforeText}${insertCode}${afterText}`)
        setCursorPosition(0)
      } else {
        const lines = code.split('\n')
        const lastBraceIndex = lines.findIndex((line) => line.includes('}'))
        const functionBody = lines.slice(1, lastBraceIndex)
        const isEmptyFunction = functionBody.every((line) => !line.trim())
        console.log('isEmptyFunction---', isEmptyFunction)
        if (isEmptyFunction) {
          lines[1] = '  ' + insertCode
        } else {
          lines.splice(lastBraceIndex, 0, '  ' + insertCode)
        }
        setCode(lines.join('\n'))
      }

      setTimeout(() => {
        codeEditor.current?.formatCode()
      }, 500)
    }
  }

  const loop = useCallback(
    (data: any[]): any[] => {
      return data.map((item) => {
        const strTitle = item.title as string
        const index = strTitle.toLowerCase().indexOf(searchValue.toLowerCase())
        const beforeStr = strTitle.substring(0, index)
        const afterStr = strTitle.slice(index + searchValue.length)
        const title =
          index > -1 ? (
            <span>
              {beforeStr}
              <span style={{ color: '#f50' }}>
                {strTitle.slice(index, index + searchValue.length)}
              </span>
              {afterStr}
            </span>
          ) : (
            <span>{strTitle}</span>
          )

        if (item.children) {
          return {
            ...item,
            title,
            children: loop(item.children),
          }
        }
        return {
          ...item,
          title,
        }
      })
    },
    [searchValue],
  )

  const filteredTreeData = useMemo(() => {
    const filterData: any = (nodes: any[]) => {
      return nodes.filter((node) => {
        const strTitle = node.title as string
        const match = strTitle.toLowerCase().includes(searchValue.toLowerCase())
        const childrenMatch = node.children ? filterData(node.children).length > 0 : false
        return match || childrenMatch
      })
    }

    if (!searchValue) return treeData

    return filterData(treeData).map((item: any) => ({
      ...item,
      children: item.children ? filterData(item.children) : undefined,
    }))
  }, [treeData, searchValue])

  const highlightedTreeData = useMemo(() => {
    if (!searchValue) return filteredTreeData
    return loop(filteredTreeData)
  }, [filteredTreeData, loop, searchValue])

  const [form] = Form.useForm()
  const [running, setRunning] = useState(false)

  const onRun = (values: any) => {
    console.log(values)
    setRunning(true)
    // 检查 calc 函数的完整性
    const lines = code.split('\n')
    const firstBraceIndex = lines.findIndex((line) => line.includes('function calc()'))

    if (firstBraceIndex === -1) {
      message.error('请不要修改 calc 函数的名称')
      return
    }
    if (!code) {
      return
    }
    evalRule({
      input: values,
      script: code,
    }).then((res) => {
      console.log(res)
      setRunning(false)
      if (res.code === 200 && res.data) {
        setLogs((pre) => [
          {
            input: res.data.input,
            output: res.data.output,
            message: `耗时${res.data.elapsed}毫秒`,
            time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
            code: res.code,
          },
          ...pre,
        ])
      } else {
        setLogs((pre) => [
          {
            input: null,
            output: null,
            message: res.message,
            time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
            code: res.code,
          },
          ...pre,
        ])
      }
    })
  }

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        console.log(defaultScript)
        setCode(
          defaultScript ||
            `function calc() {

}`,
        )
      }, 300)
    } else {
      setCode(
        `function calc() {

}`,
      )
    }
  }, [defaultScript, open])

  return (
    <Drawer
      title="编辑规则"
      width="100%"
      open={open}
      onClose={onCancel}
      // zIndex={6666}
      footer={
        <Row justify="center">
          <Space>
            <Button onClick={onCancel} disabled={false}>
              取消
            </Button>
            <Button
              type="primary"
              onClick={() => {
                onSave?.(code)
              }}
            >
              保存
            </Button>
          </Space>
        </Row>
      }
    >
      <Row justify="space-between" gutter={16}>
        <Col span={7}>
          <div className={styles['rule-left']}>
            <h3>快捷命令</h3>
            <div className={styles['rule-left-content']}>
              <Input.Search
                placeholder="搜索关键字"
                onSearch={setSearchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                style={{ width: '100%' }}
                disabled={false}
              />
              <div className={styles.tree_box} style={{ height: 430, marginTop: 16 }}>
                <Tree
                  treeData={highlightedTreeData}
                  expandedKeys={expandedKeys}
                  onExpand={setExpandedKeys as any}
                  onSelect={onSelectTreeNode}
                  selectedKeys={selectedKeys}
                />
              </div>
            </div>
            <h3>概述</h3>
            <div className={styles['rule-left-content']} style={{ height: 120 }}>
              {desc}
            </div>
          </div>
        </Col>
        <Col span={17}>
          <div className={styles['rule-right']}>
            <h3>代码框</h3>
            <div className={styles.codeBox} style={{ height: 320, marginBottom: 16 }}>
              <CodeEditor
                isView={isView}
                ref={codeEditor}
                value={code}
                onChange={setCode}
                // onFocus={() => setIsFocused(true)}
                // onBlur={() => setIsFocused(false)}
                onCursorChange={(position) => setCursorPosition(position)}
              />
            </div>
            <Row gutter={12}>
              <Col span={12}>
                <h3>在线调试</h3>
                <div className={styles['rule-right-content']} style={{ height: 324 }}>
                  <div className={styles['rule-form-box']}>
                    <Form layout="vertical" form={form} onFinish={onRun} disabled={false}>
                      {propertyList
                        ?.filter((item) => item.value !== curidentifier)
                        ?.map((item) => {
                          const data: any = item.extra?.dataType ?? item.extra
                          const dataType = data?.type?.toUpperCase()
                          const limitProps = !Array.isArray(data.specs) ? data.specs : {}
                          // console.log(limitProps)
                          return (
                            <Form.Item label={item.label} name={item.value} key={item.value}>
                              <SpecsItem dataType={dataType as any} limitProps={limitProps} />
                            </Form.Item>
                          )
                        })}
                    </Form>
                  </div>
                  <Row justify="center">
                    <Button
                      type="primary"
                      loading={running}
                      onClick={() => form.submit()}
                      disabled={false}
                    >
                      运行
                    </Button>
                  </Row>
                </div>
              </Col>
              <Col span={12}>
                <h3>运行结果</h3>
                <div className={styles['rule-right-content']} style={{ height: 324 }}>
                  {logs.map((item) => (
                    <div className={styles.log} key={item.time}>
                      <div>
                        <span>运行时间：</span>
                        <span>{item.time}</span>
                      </div>
                      <div>
                        <span>调试{item.code === 200 ? '成功' : '失败'}：</span>
                        <span>{item.message}</span>
                      </div>
                      <div>
                        <span>输入结果：</span>
                        <span>{item.input ? JSON.stringify(item.input) : ''}</span>
                      </div>
                      <div>
                        <span>输出结果：</span>
                        <span>{item.output ? JSON.stringify(item.output) : ''}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </Drawer>
  )
}

export default Rule
