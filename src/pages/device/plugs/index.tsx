/*
 * @Author: liuyue
 * @Date: 2023-10-23 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:43:30
 * @Description: 插件管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo, useCallback } from 'react'
import { FuncButton, Table, Title } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
// import AddModal from './add'
import { Form, message } from 'antd'
import { DeviceApi, PlugsApi } from '@/api/device'
// import { Context } from './context'
import modal from 'antd/es/modal'
import AddCavasModal from './addCavas'
import BindTopic from './bind'
import { useTranslation } from 'react-i18next'
const Modal: React.FC = () => {
  const { t } = useTranslation('device')
  // 获取产品列表
  const { data: productList } = useQuery(['productList'], async () => {
    const res = await DeviceApi.getProductPage({})
    return (
      res.data?.map((item: any) => ({
        label: item.productName,
        value: item.productKey,
        nodeType: item.nodeType,
      })) || []
    )
  })
  const queryClient = useQueryClient()

  // 新增编辑
  const [showModal, setShowModal] = useState(false)
  const [id, setId] = useState<number>()
  const [form] = Form.useForm()
  const [isView, setIsView] = useState(false)
  const [isAdd, setIsAdd] = useState(false)
  const onAdd = () => {
    setShowModal(true)
    setId(undefined)
    setIsAdd(true)
  }
  const onAddCancel = useCallback(() => {
    setShowModal(false)
    setId(undefined)
    form.resetFields()
    setIsView(false)
    setIsAdd(false)
  }, [form])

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
  const { isFetching, data: plugsList } = useQuery(['plugsPage', params], async () => {
    const res: any = await PlugsApi.getPluginPage(params)
    return res.data
  })
  const updataPage = useCallback(() => {
    setTimeout(() => {
      if (page.pageNum === 1) {
        queryClient.fetchQuery(['plugsPage', params])
      } else {
        setPage((p) => ({
          ...p,
          pageNum: 1,
        }))
      }
    }, 1000)
  }, [page.pageNum, params, queryClient])

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish } = useMutation(
    ['addOrUpdateTagPage'],
    async (v: any) => {
      const { param, success, error } = v
      if ('id' in param && param.id) {
        // 编辑
        const res = await PlugsApi.updatePlugin(param)
        return {
          code: res.code,
          type: 'edit',
          success: success,
          error: error,
        }
      }
      const res: any = await PlugsApi.addPlugin(param)
      setId(res?.data)
      return {
        code: res.code,
        type: 'add',
        success: success,
        error: error,
      }
    },
    {
      onSuccess: ({ code, type, success, error }) => {
        if (code !== 200) {
          error?.()
          return
        }
        success?.()
        if (type === 'edit' || page.pageNum === 1) {
          queryClient.fetchQuery(['plugsPage', params])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  // 禁用
  const { mutate: onInvoke } = useMutation(
    ['invokePage'],
    async (param: { id: number }) => {
      return await PlugsApi.disablePlugin(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        updataPage()
      },
    },
  )

  //绑定topic
  const [bindVisible, setBindVisible] = useState(false)
  const [productKey, setProductKey] = useState()
  const [pluginId, setPluginId] = useState()
  const [bindTopicId, setBindTopicId] = useState()
  const onBindCancel = useCallback(() => {
    setBindVisible(false)
    setProductKey(undefined)
    setPluginId(undefined)
    setBindTopicId(undefined)
  }, [])
  const onBindFinish = useCallback(() => {
    onBindCancel()
    queryClient.fetchQuery(['plugsPage', params])
  }, [onBindCancel, params, queryClient])

  // 解绑
  const { mutate: onUnBindTopic } = useMutation(
    ['bindTopic'],
    async (param: { pluginId: number }) => {
      const res: any = await PlugsApi.unBindTopic(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['plugsPage', params])
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteProductPage'],
    async (param: { id: number }) => {
      return await PlugsApi.deletePlugin(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        message.success(t('$删除成功！$'))
        queryClient.fetchQuery(['plugsPage', params])
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'edit') {
      setShowModal(true)
      form.setFieldsValue({
        ...record,
      })
      setId(record.id)
    }
    if (type === 'view') {
      setShowModal(true)
      form.setFieldsValue({
        ...record,
      })
      setId(record.id)
      setIsView(true)
    }
    if (type === 'invoke') {
      if (record.status === 'DEPLOYED') {
        modal.confirm({
          title: `确认禁用【${record.productName}】的插件？`,
          onOk: () =>
            onInvoke({
              id: record.id,
            }),
        })
      }
    }
    if (type === 'bind') {
      if (!!record?.topicId) {
        onUnBindTopic({
          pluginId: record?.id,
        })
      } else {
        setBindVisible(true)
        setProductKey(record?.productKey)
        setPluginId(record.id)
        setBindTopicId(record.topicId)
      }
    }
    if (type === 'delete') {
      onDelete({
        id: record.id,
      })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['edit', 'view', 'invoke', 'bind', 'delete'],
    onClick: onAction,
    fixed: 'right',
    width: 150,
    render: {
      invoke: () => {
        return <a>{t('$禁用$')}</a>
      },
      bind: (record) => {
        return !!record?.topicId ? <a>{t('$解绑topic$')}</a> : <a>{t('$绑定topic$')}</a>
      },
    },
    disabled: (item, record: any) => {
      return (
        (record.status !== 'DEPLOYED' && item === 'invoke') ||
        (record.status === 'DEPLOYED' && item === 'edit')
      )
    },
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.productName}】${t('$吗$')}`
    },
  })
  return (
    <Main>
      {!showModal && (
        <>
          <Title>
            <SearchForm
              onSearch={(v) => {
                setPage((p) => ({
                  ...p,
                  pageNum: 1,
                }))
                setSearchParams(v)
                queryClient.fetchQuery(['plugsPage', params])
              }}
            />
            <FuncButton code={['add']} onClick={onAdd} />
          </Title>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={plugsList?.records}
            pagination={{
              current: page.pageNum,
              pageSize: page.pageSize,
              total: plugsList?.total,
            }}
            onPageChange={setPage}
            loading={isFetching}
          />
        </>
      )}

      <AddCavasModal
        form={form}
        onSubmit={onAddOrUpdataFinish}
        onCancel={onAddCancel}
        productList={productList}
        isView={isView}
        isAdd={isAdd}
        updataPage={updataPage}
        showModal={showModal}
        id={id}
      />

      <BindTopic
        visible={bindVisible}
        onSubmit={onBindFinish}
        onCancel={onBindCancel}
        productKey={productKey}
        pluginId={pluginId}
        bindTopicId={bindTopicId}
      />
    </Main>
  )
}
export default Modal
