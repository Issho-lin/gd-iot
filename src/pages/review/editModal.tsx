/*
 * @Author: liuyue
 * @Date: 2024-05-09 11:17:31
 * @LastEditors: liuyue
 * @LastEditTime: 2024-06-04 09:29:24
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import { useCallback, useEffect, useState } from 'react'
import './index.module.less'
import { Input } from 'antd'
import HighCode from '@/components/code/high'
interface IP {
  visible: boolean
  onCancel?: () => void
  title: string
  content: string
  onEditFinish?: () => void
  curretContent: any
}

const EditModal: React.FC<IP> = ({
  visible,
  onCancel,
  title,
  content,
  onEditFinish,
  curretContent,
}) => {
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

  const onSave = useCallback(() => {
    if (title === 'instruction') {
      curretContent.instruction = contentData
    }
    if (title === 'input') {
      curretContent.instance[0].input = contentData
    }
    if (title === 'output') {
      curretContent.instance[0].output = contentData
    }
    onEditFinish?.()
  }, [curretContent, title, onEditFinish, contentData])

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={800}
      title={'编辑' + title}
      bodyStyle={{ padding: '40px 100px' }}
      footer={
        <>
          <Button key="back" onClick={onCancel}>
            关闭
          </Button>
          <Button className="ant-btn ant-btn-primary" onClick={onSave}>
            保存
          </Button>
        </>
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
          isView={false}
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
export default EditModal
