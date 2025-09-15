/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 11:01:51
 * @Description: 产品管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo, useCallback } from 'react'
import { FuncButton, Table, Title } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns, detailMap } from './const'
import Detail from './detail'
import AddModal from './add'
import { Form } from 'antd'
import { TagApi } from '@/api/device'
import Associate from './associate'
import { useTranslation } from 'react-i18next'
const Modal: React.FC = () => {
  const { t } = useTranslation('device')
  const queryClient = useQueryClient()
  // 详情
  const [showDetail, setShowDetail] = useState(false)
  const [id, setId] = useState<number | null>(null)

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
      orders: 'create_time.desc',
    }
  }, [page, searchParams])

  // 获取列表
  const { isFetching, data: tagList } = useQuery(['tagPage', params], async () => {
    const res: any = await TagApi.getTagPage(params)
    return res.data
  })

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateTagPage'],
    async (param: any) => {
      if ('id' in param && param.id) {
        // 编辑
        console.log(2222)
        const res = await TagApi.updateTag(param)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await TagApi.addTag(param)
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
        setShowModal(false)
        form.resetFields()
        if (type === 'edit' || page.pageNum === 1) {
          queryClient.fetchQuery(['tagPage', params])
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
    ['deleteTagPage'],
    async (param: { id: number }) => {
      const res = await TagApi.deleteTag(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && tagList?.records.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['tagPage', params])
        }
      },
    },
  )
  const [associateVisible, setAssociateVisible] = useState(false)
  const [tagType, setTagType] = useState('DEVICE')
  const onAssociateCancel = useCallback(() => {
    setAssociateVisible(false)
    setId(null)
    setTagType('DEVICE')
  }, [])

  // 绑定成功
  const onAssociateSubmit = useCallback(() => {
    setPage((p) => ({
      ...p,
      pageNum: 1,
    }))
    queryClient.fetchQuery(['tagPage', params])
    onAssociateCancel()
  }, [onAssociateCancel, params, queryClient])

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'detail') {
      setShowDetail(true)
      setId(record.id)
    }
    if (type === 'edit') {
      setShowModal(true)
      form.setFieldsValue({
        ...record,
      })
      setId(record.id)
    }
    if (type === 'delete') {
      onDelete({
        id: record.id,
      })
    }
    if (type === 'relevance') {
      setAssociateVisible(true)
      setTagType(record.tagType)
      setId(record.id)
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['relevance', 'detail', 'edit', 'delete'],
    onClick: onAction,
    fixed: 'right',
    width: 170,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.tagName}】${t('$吗$')}`
    },
    render: {
      relevance: (record: any) =>
        record?.tagType === 'DEVICE' ? <a>{t('$关联设备$')}</a> : <a>{t('$关联产品$')}</a>,
    },
  })
  return (
    <Main>
      <Title>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['tagPage', params])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={tagList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: tagList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />
      <Detail
        visible={showDetail}
        id={id}
        onCancel={() => {
          setShowDetail(false)
          setId(null)
          queryClient.fetchQuery(['tagPage', params])
        }}
        basicData={tagList?.records?.find((item: { id: number | null }) => item.id === id)}
      />

      <AddModal
        form={form}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={() => {
          setShowModal(false)
          setId(null)
          form.resetFields()
        }}
        id={id}
        confirmLoading={isLoading}
      />

      <Associate
        visible={associateVisible}
        onCancel={onAssociateCancel}
        onSubmit={onAssociateSubmit}
        columns={detailMap.colums?.[tagType]}
        tagType={tagType}
        tagId={id}
      />
    </Main>
  )
}
export default Modal
