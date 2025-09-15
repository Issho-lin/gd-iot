/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 16:48:07
 * @Description: 第三方应用订阅
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo, useCallback } from 'react'
import { FuncButton, Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { Form } from 'antd'
import { ModelApi } from '@/api/device'
import { useTranslation } from 'react-i18next'

const Topic: React.FC<{ productKey: string }> = ({ productKey }) => {
  const { t } = useTranslation('device')
  const queryClient = useQueryClient()

  const [id, setId] = useState<number | null>(null)
  const [isView, setIsView] = useState(false)

  // 新增编辑
  const [showModal, setShowModal] = useState(false)

  const onAdd = () => {
    setShowModal(true)
    setId(null)
  }

  const [form] = Form.useForm()

  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })

  const [searchParams, setSearchParams] = useState({})

  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      productKey: productKey,
    }
  }, [page, productKey, searchParams])

  // 获取列表
  const { isFetching, data: topicList } = useQuery(['topicPage', params], async () => {
    const res: any = await ModelApi.getTopicPage(params)
    return res.data
  })

  const onAddCancel = useCallback(() => {
    setShowModal(false)
    setId(null)
    form.resetFields()
    setIsView(false)
  }, [form])

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateTopicPage'],
    async (param: any) => {
      if ('id' in param && param.id) {
        // 编辑
        const res = await ModelApi.updateTopic({
          ...param,
          productKey: productKey,
        })
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await ModelApi.addTopic({
        ...param,
        productKey: productKey,
      })
      return {
        code: res.code,
        type: 'add',
      }
    },
    {
      onSuccess: ({ code, type }) => {
        if (code !== 200) {
          return
        }
        onAddCancel()
        form.resetFields()
        if (type === 'edit' || page.pageNum === 1) {
          queryClient.fetchQuery(['topicPage', params])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteTopicPage'],
    async (param: { id: number }) => {
      return await ModelApi.deleteTopic(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['topicPage', params])
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'edit') {
      setShowModal(true)
      setId(record.id)
      form.setFieldsValue(record)
    }

    if (type === 'view') {
      setIsView(true)
      setId(record.id)
      setShowModal(true)
      form.setFieldsValue(record)
    }

    if (type === 'delete') {
      onDelete({ id: record.id })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['view', 'edit', 'delete'],
    onClick: onAction,
    fixed: 'right',
    width: 160,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.topic}】${t('$吗$')}`
    },
  })

  return (
    <div>
      <div
        style={{
          marginBottom: '26px',
          marginTop: '16px',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({ ...p, pageNum: 1 }))
            setSearchParams(v)

            queryClient.fetchQuery(['topicPage', params])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={topicList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: topicList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <AddModal
        form={form}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={onAddCancel}
        id={id}
        isView={isView}
        confirmLoading={isLoading}
      />
    </div>
  )
}
export default Topic
