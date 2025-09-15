/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-09 14:48:24
 * @Description: 第三方应用订阅
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { useState, useMemo, useCallback, useEffect } from 'react'
import { FuncButton, Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { Form, message } from 'antd'
import { AppApi } from '@/api/engine'
import { DeviceApi } from '@/api/device'
import styles from './index.module.less'
import modal from 'antd/es/modal'
import { useTranslation } from 'react-i18next'
const App: React.FC = () => {
  const { t } = useTranslation('engine')
  const { i18n } = useTranslation()
  //获取url上的productKey和id参数
  const productKeysFromUrl = new URLSearchParams(window.location.search).get('productKey')
  const idsFromUrl = new URLSearchParams(window.location.search).get('ids')
  const queryClient = useQueryClient()
  const [ids, setIds] = useState<string | null>(null)
  const [isView, setIsView] = useState(false)

  // 新增编辑
  const [showModal, setShowModal] = useState(false)
  const onAdd = () => {
    setShowModal(true)
    setIds(null)
  }
  const [form] = Form.useForm()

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
      ids: idsFromUrl,
    }
  }, [idsFromUrl, page, searchParams])

  // 获取列表
  const { isFetching, data: appList } = useQuery(['appPage', params], async () => {
    const res = await AppApi.getServerSubscribePage(params)
    return res.data
  })
  const onAddCancel = useCallback(() => {
    setShowModal(false)
    setIds(null)
    form.resetFields()
    setIsView(false)
  }, [form])
  const CustomContent = (failList: any) => {
    return (
      <div>
        {failList?.map((item: string, idx: number) => {
          return (
            // eslint-disable-next-line react/no-array-index-key
            <div key={idx}>{item}</div>
          )
        })}
      </div>
    )
  }

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateTagPage'],
    async (param: any) => {
      if ('ids' in param && param.ids) {
        // 编辑
        const res: any = await AppApi.updateServerSubscribe(param)
        return {
          code: res.code,
          type: 'edit',
          data: res.data,
        }
      }
      const res: any = await AppApi.addServerSubscribe(param)
      return {
        code: res.code,
        type: 'add',
        data: res.data,
      }
    },
    {
      onSuccess: ({ code, type, data }) => {
        if (code !== 200) {
          return
        }
        onAddCancel()
        form.resetFields()
        if (!!data) {
          if (data?.failQty === 0) {
            //全部成功
            message?.success(t('$配置成功$'))
          } else {
            modal.info({
              title:
                data?.successQty === 0
                  ? t('$配置失败$')
                  : `已成功配置${data?.successQty}条订阅，失败${data?.failQty}条`,
              content: CustomContent(data?.failList),
            })
          }
        }

        //清除url上的参数
        if (idsFromUrl || productKeysFromUrl) {
          setSearchParams((p) => {
            return {
              ...p,
              productKey: undefined,
            }
          })
          searchForm.setFieldsValue({
            ...searchForm.getFieldsValue(),
            productKey: undefined,
          })
          window.history?.replaceState({}, '', window.location.pathname)
        }
        if (page.pageNum > 1) {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        } else {
          queryClient.fetchQuery(['appPage', params])
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteTagPage'],
    async (param: { ids: number }) => {
      const res = await AppApi.deleteServerSubscribe(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && appList?.records.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['appPage', params])
        }
      },
    },
  )

  //从产品订阅管理跳转而来
  //打开新增
  useEffect(() => {
    if (!idsFromUrl && productKeysFromUrl) {
      setShowModal(true)
      setIds(null)
      form.setFieldsValue({
        productKeys: productKeysFromUrl?.split(','),
      })
    }
  }, [form, idsFromUrl, productKeysFromUrl])

  //打开编辑
  useEffect(() => {
    if (idsFromUrl) {
      setShowModal(true)
      setIds(idsFromUrl)
      searchForm.setFieldsValue({
        ...searchForm.getFieldsValue(),
        productKey: productKeysFromUrl,
      })
      setSearchParams((p) => ({
        ...p,
        productKey: productKeysFromUrl,
      }))
    }
  }, [idsFromUrl, productKeysFromUrl, searchForm])

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'edit') {
      setShowModal(true)
      setIds(record.ids)
    }
    if (type === 'delete') {
      onDelete({
        ids: record.ids,
      })
    }
    if (type === 'view') {
      setIsView(true)
      setIds(record.ids)
      setShowModal(true)
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['view', 'edit', 'delete'],
    onClick: onAction,
    fixed: 'right',
    width: 170,
    deleteTip: (record: any) => {
      //确认删除【产品A】与【适配器1】的绑定关系？
      return i18n.language === 'zh_CN'
        ? `确认删除【${record.productName}】的该条订阅吗？`
        : `Are you sure you want to delete this subscription for a【${record.appName}】?`
    },
  })
  const { data: appOptions } = useQuery(['appOptions'], async () => {
    const res: any = await AppApi.getThirdAppList()
    return (
      res.data?.map((item: any): any => {
        return {
          label: item?.thirdAppName,
          value: item?.appKey,
        }
      }) || []
    )
  })
  return (
    <div>
      <div className={styles.top}>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            //清除url上的参数
            if (idsFromUrl || productKeysFromUrl) {
              setSearchParams({
                ...v,
                productKey: undefined,
              })
              searchForm.setFieldsValue({
                ...v,
                productKey: undefined,
              })
              window.history?.replaceState({}, '', window.location.pathname)
            } else {
              setSearchParams(v)
            }
            queryClient.fetchQuery(['appPage', params])
          }}
          searchForm={searchForm}
          appOptions={appOptions}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </div>
      <Table
        rowKey="ids"
        columns={columns}
        dataSource={appList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: appList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <AddModal
        form={form}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={onAddCancel}
        ids={ids}
        isView={isView}
        confirmLoading={isLoading}
        records={appList?.records}
        appOptions={appOptions}
      />
    </div>
  )
}
export default App
