/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-09 14:47:10
 * @Description: 第三方应用订阅
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { useState, useMemo, useCallback, useEffect } from 'react'
import { FuncButton, Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { Form } from 'antd'
import { AppApi } from '@/api/engine'
import styles from '../index.module.less'
import { useColumns } from './const'
import AddModal from './add'
import { useTranslation } from 'react-i18next'

const Config: React.FC = () => {
  const { i18n } = useTranslation()
  const queryClient = useQueryClient()

  const [id, setId] = useState<string | null>(null)
  const [isView, setIsView] = useState(false)
  const [editData, setEditData] = useState()

  // 新增编辑
  const [showModal, setShowModal] = useState(false)

  const onAdd = () => {
    setShowModal(true)
    setId(null)
    setIsView(false)
    setEditData(undefined)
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
    }
  }, [page, searchParams])

  // 获取列表
  const [configShowList, setConfigShowList] = useState<any>([])

  const { isFetching, data: configList } = useQuery(['configPage', params], async () => {
    const res: any = await AppApi.getConfigPage(params)
    const list = res.data.records.map((item: any) => {
      return {
        ...item,
        secretShow: false,
      }
    })
    setConfigShowList(list)

    return {
      records: list || [],
      total: res.data?.total,
    }
  })

  const onAddCancel = useCallback(() => {
    setShowModal(false)
    setId(null)
    form.resetFields()
    setIsView(false)
    setEditData(undefined)
  }, [form])

  // 新增编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdateTagPage'],
    async (param: any) => {
      if ('id' in param && param.id) {
        // 编辑
        const res = await AppApi.updateConfigServerSubscribe(param)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await AppApi.addConfigServerSubscribe(param)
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
          queryClient.fetchQuery(['configPage', params])
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteTagPage'],
    async (param: { id: number }) => {
      const res = await AppApi.deleteConfigServerSubscribe(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && configList?.records.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['configPage', params])
        }
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'edit' || type === 'view') {
      setShowModal(true)
      setId(record.id)
      setIsView(false)
      setEditData(record)
    }

    if (type === 'delete') {
      onDelete({ id: record.id })
    }

    if (type === 'view') {
      setIsView(true)
    }
  }

  const onShowSecret = useCallback(
    (record: any) => {
      const list = configList?.records?.map((item: any) => {
        return {
          ...item,
          secretShow: record.id === item.id ? !record.secretShow : item.secretShow,
        }
      })
      setConfigShowList(list)
    },
    [configList?.records],
  )

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: useColumns(onShowSecret),
    actions: ['view', 'edit', 'delete'],
    onClick: onAction,
    fixed: 'right',
    width: 170,
    deleteTip: (record: any) => {
      return i18n.language === 'zh_CN'
        ? `确认删除【${record.appName}】的配置吗？`
        : `Are you sure you want to delete the configuration of【${record.appName}】?`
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
            setPage((p) => ({ ...p, pageNum: 1 }))
            setSearchParams(v)
            queryClient.fetchQuery(['configPage', params])
          }}
          searchForm={searchForm}
          appOptions={appOptions}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={configShowList}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: configList?.total,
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
        appOptions={appOptions}
        editData={editData}
      />
    </div>
  )
}
export default Config
