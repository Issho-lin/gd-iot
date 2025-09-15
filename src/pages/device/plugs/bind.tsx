/*
 * @Author: liuyue
 * @Date:  2024-04-22 15:22:03
 * @LastEditors: liuyue
 * @LastEditTime: 2024-04-22 16:46:36
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Table } from '@/components'
import { Modal, Col, Input, Row, Button, message } from 'antd'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ModelApi, PlugsApi } from '@/api/device'
import { _topicColumns } from './const'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  onSubmit?: () => void
  productKey?: string
  pluginId?: string
  bindTopicId?: string
}
const BindTopic: React.FC<IP> = ({
  visible,
  onCancel,
  onSubmit,
  productKey,
  pluginId,
  bindTopicId,
}) => {
  const { t } = useTranslation('device')
  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 1000,
  })
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([])
  const [topicSearchVal, setTopicSearchVal] = useState<string>()
  const [topicsearchKey, setTopicSearchKey] = useState<string>('')
  const [identifySearchVal, setIdentifySearchVal] = useState<string>()
  const [identifysearchKey, setIdentifySearchKey] = useState<string>('')
  useEffect(() => {
    if (!visible) {
      setSelectedRowKeys([])
      setTopicSearchVal('')
      setTopicSearchKey('')
      setIdentifySearchVal('')
      setIdentifySearchKey('')
    }
  }, [visible])
  useEffect(() => {
    if (visible && !!bindTopicId) {
      setSelectedRowKeys([parseInt(bindTopicId, 10)])
    }
  }, [bindTopicId, visible])
  const params = useMemo(() => {
    return {
      ...page,
      topic: topicsearchKey,
      identify: identifysearchKey,
      productKey: productKey,
    }
  }, [identifysearchKey, page, productKey, topicsearchKey])

  // 获取列表
  const { data: topicList } = useQuery(
    ['topicPage', topicsearchKey, identifysearchKey, page, visible],
    async () => {
      if (!visible || !productKey) {
        return {
          records: [],
          total: 0,
        }
      }
      const res: any = await ModelApi.getTopicPage(params)
      return res.data
    },
  )

  // 绑定
  const { mutate: onBindTopic } = useMutation(
    ['bindTopic'],
    async (param: PlugsApi.ReqBindTopic) => {
      const res: any = await PlugsApi.bindTopic(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        onSubmit?.()
      },
    },
  )
  const onOk = () => {
    if (!pluginId || !productKey) {
      return
    }
    if (!selectedRowKeys?.[0]) {
      message?.error(t('$请选择toplic$'))
      return
    }
    onBindTopic({
      productKey: productKey,
      topicId: selectedRowKeys?.[0],
      pluginId: pluginId,
    })
  }
  const onRowSelect = useCallback(
    (
      row: {
        id: number
      },
      selected: any,
    ) => {
      if (selected) {
        setSelectedRowKeys(() => [row.id])
      } else {
        setSelectedRowKeys([])
      }
    },
    [],
  )
  const onGetCheckboxProps = useCallback(
    () => ({
      disabled: !!bindTopicId,
    }),
    [bindTopicId],
  )
  return (
    <Modal
      visible={visible}
      onCancel={onCancel}
      width={800}
      title={t('$绑定topic$')}
      onOk={onOk}
      footer={
        bindTopicId ? (
          <Button key="back" onClick={onCancel}>
            {t('$关闭$')}
          </Button>
        ) : (
          <div>
            <Button className="ant-btn ant-btn-primary" onClick={onCancel}>
              {t('$取消$')}
            </Button>
            <Button className="ant-btn ant-btn-primary" onClick={onOk}>
              {t('$确定$')}
            </Button>
          </div>
        )
      }
    >
      <div>
        <Input.Search
          value={topicSearchVal}
          onSearch={(v) => setTopicSearchKey(v)}
          onChange={(e) => setTopicSearchVal(e.target.value)}
          style={{
            width: 'calc(50% - 10px)',
            margin: '20px 20px 20px 0',
            display: 'inline-block',
          }}
          placeholder={t('$请输入topic$')}
        />

        <Input.Search
          value={identifySearchVal}
          onSearch={(v) => setIdentifySearchKey(v)}
          onChange={(e) => setIdentifySearchVal(e.target.value)}
          style={{
            width: 'calc(50% - 10px)',
            margin: '20px 0px',
            display: 'inline-block',
          }}
          placeholder={t('$请输入事件，服务标识符$')}
        />
        <Table
          rowKey={'id'}
          columns={_topicColumns}
          dataSource={topicList?.records}
          pagination={false}
          onPageChange={setPage}
          rowSelection={{
            type: 'checkbox',
            onSelect: onRowSelect,
            selectedRowKeys,
            hideSelectAll: true,
            getCheckboxProps: onGetCheckboxProps,
          }}
          scroll={{
            y: 300,
          }}
        />
      </div>
    </Modal>
  )
}
export default BindTopic
