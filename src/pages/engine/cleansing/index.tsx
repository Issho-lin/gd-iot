/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-18 16:06:20
 * @Description: 数据清洗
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
import { Form } from 'antd'
import { CleanApi } from '@/api/engine'
import { DeviceApi } from '@/api/device'
import { Context } from './context'
import AddCleansing from './add'
import { useTranslation } from 'react-i18next'
const Cleansing: React.FC = () => {
  const { t } = useTranslation('engine')
  const queryClient = useQueryClient()
  const [cleanId, setCleanId] = useState<number>()
  const [isView, setIsView] = useState(false)

  // 新增编辑
  const [showModal, setShowModal] = useState(false)
  const [form] = Form.useForm()
  const onAdd = () => {
    setShowModal(true)
    setCleanId(undefined)
  }

  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [searchParams, setSearchParams] = useState({})
  const [searchForm] = Form.useForm()
  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
    }
  }, [page, searchParams])

  // 获取列表
  const { isFetching, data: cleansingList } = useQuery(['cleansingPage', params], async () => {
    const res: any = await CleanApi.getCleanPage(params)
    return res.data
  })
  const onAddCancel = useCallback(() => {
    setShowModal(false)
    setCleanId(undefined)
    form.resetFields()
    setIsView(false)
  }, [form])

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdatecleanPage'],
    async (param: any) => {
      console.log(param, 'add-param')
      if ('cleanId' in param && param.cleanId) {
        // 编辑
        const res = await CleanApi.updateClean(param)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await CleanApi.addClean(param)
      return {
        code: res.code,
        type: 'add',
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        onAddCancel()
        form.resetFields()
        if (page.pageNum > 1) {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        } else {
          queryClient.fetchQuery(['cleansingPage', params])
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteTagPage'],
    async (param: { cleanId: number }) => {
      const res = await CleanApi.deleteClean(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && cleansingList?.records.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['cleansingPage', params])
        }
      },
    },
  )

  // 启用禁用
  const { mutate: onUpdateCleanStatus } = useMutation(
    ['invokeClearPage'],
    async (param: { cleanId: number; status: string }) => {
      const res = await CleanApi.updateCleanStatus(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && cleansingList?.records.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['cleansingPage', params])
        }
      },
    },
  )
  // 点击编辑
  const onEdit = async (record: CleanApi.ReqUpdateClean) => {
    setShowModal(true)
    // 获取规则详情
    const res: any = await CleanApi.getCleanDetail({
      cleanId: record.cleanId,
    })
    if (res.data) {
      setCleanId(record.cleanId)
      const { data } = res
      form.setFieldsValue({
        dataCleanName: data.dataCleanName,
        remark: data.remark,
        cleanStrategy: data.cleanStrategy,
        cleanList: data.dataCleanConditionVOList
          ?.filter((c: { cleanType: string }) => c.cleanType === 'CLEAN')
          ?.map((item: any) => {
            return {
              clean: {
                productKey: item?.productKey,
                propertyFilter: {
                  propertyIdentifier: item?.propertyIdentifier,
                  propertyIdentifierName: item?.propertyIdentifierName,
                  operator: item?.operator,
                  value: item?.value,
                  valueName: item?.valueName,
                  cleanType: item?.cleanType,
                },
              },
            }
          }),
        repearList: data.dataCleanConditionVOList
          ?.filter((r: { cleanType: string }) => r.cleanType === 'REPEAT')
          ?.map((item: any) => {
            return {
              repear: {
                productKey: item?.productKey,
              },
            }
          }),
      })
    }
  }

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'edit') {
      onEdit(record)
    }
    if (type === 'delete') {
      onDelete({
        cleanId: record.cleanId,
      })
    }
    if (type === 'view') {
      onEdit(record)
      setIsView(true)
    }
    if (type === 'invoke') {
      onUpdateCleanStatus({
        cleanId: record.cleanId,
        status: record.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
      })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['view', 'edit', 'delete', 'invoke'],
    onClick: onAction,
    fixed: 'right',
    width: 170,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.dataCleanName}】${t('$吗$')}`
    },
    render: {
      invoke: (record: any) =>
        record?.status === 'ACTIVE' ? <a>{t('$停用$')}</a> : <a>{t('$启用$')}</a>,
    },
    disabled: (item, record: any) => {
      return record?.status === 'ACTIVE' && (item === 'edit' || item === 'delete')
    },
  })

  // 获取产品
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
  const ctxValue = useMemo(
    () => ({
      cleanId,
    }),
    [cleanId],
  )
  if (showModal) {
    return (
      <Context.Provider value={ctxValue}>
        <AddCleansing
          form={form}
          onSubmit={onAddOrUpdataFinish}
          onCancel={onAddCancel}
          isView={isView}
          confirmLoading={isLoading}
        />
      </Context.Provider>
    )
  }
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
            queryClient.fetchQuery(['cleansingPage', params])
          }}
          productList={productList}
          searchForm={searchForm}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>

      <Table
        rowKey="cleanId"
        columns={columns}
        dataSource={cleansingList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: cleansingList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />
    </Main>
  )
}
export default Cleansing
