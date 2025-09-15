/*
 * @Author: liuyue
 * @Date: 2024-05-09 11:17:31
 * @LastEditors: liuyue
 * @LastEditTime: 2024-05-09 15:15:45
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import { Button, Input } from 'antd'
import { useEffect, useState } from 'react'
import HighCode from '@/components/code/high'

interface IP {
  visible: boolean
  onCancel?: () => void
  title: string
  content: string
}

const FullModal: React.FC<IP> = ({ visible, onCancel, title, content }) => {
  const [searchVal, setSearchVal] = useState<string>()
  const [searchKey, setSearchKey] = useState<string>()

  const [contentCode, setContentCode] = useState<string>('')
  const [contentData, setContentData] = useState<string>('')

  useEffect(() => {
    if (visible && !!content) {
      setTimeout(() => {
        setContentCode(content)
        setContentData(content)
      }, 300)
    }
  }, [content, visible])

  useEffect(() => {
    if (!visible) {
      setContentCode('')
      setContentData('')
      setSearchVal('')
      setSearchKey('')
    }
  }, [visible])

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={800}
      title={'查看' + title}
      bodyStyle={{ padding: '40px 100px' }}
      footer={
        <Button key="back" onClick={onCancel}>
          关闭
        </Button>
      }
    >
      <Input.Search
        placeholder={'请输入关键字进行高亮搜索'}
        value={searchVal}
        onChange={(e) => setSearchVal(e.target.value)}
        onSearch={(v) => setSearchKey(v)}
      />

      {visible && (
        <HighCode
          isView={true}
          code={contentCode}
          visible={visible}
          onChange={(v) => {
            setContentData(v)
          }}
          highLight={searchKey}
        />
      )}
    </Modal>
  )
}
export default FullModal
