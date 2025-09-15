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
import Main from '@/layouts/main'
import { useState, useMemo, useCallback } from 'react'
import { FuncButton, Table, Title } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { Form, Modal, message } from 'antd'
import { AppManageApi } from '@/api/setting'
import { handleCopyValue } from '@/utils/copy'
import { useTranslation } from 'react-i18next'
const App: React.FC = () => {
  const { t } = useTranslation('setting')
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
    }
  }, [page, searchParams])

  // 获取列表
  const { isFetching, data: appList } = useQuery(['appManagePage', params], async () => {
    const res: any = await AppManageApi.getThirdAppPages(params)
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
    ['addOrUpdateAppManage'],
    async (param: any) => {
      if ('id' in param && param.id) {
        // 编辑
        const res = await AppManageApi.updateThirdApp(param)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await AppManageApi.addThirdApp(param)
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
          queryClient.fetchQuery(['appManagePage', params])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  // 冻结/解冻
  const { mutate: onDelete } = useMutation(
    ['deleteAppManage'],
    async (param: { id: number; status: number }) => {
      const res = await AppManageApi.freezeThirdApp(param)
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
          queryClient.fetchQuery(['appManagePage', params])
        }
      },
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    console.log(type)
    if (type === 'edit') {
      setShowModal(true)
      setId(record.id)
    }
    if (type === 'freeze') {
      //二次确认
      Modal.confirm({
        title: record.status === 0 ? t('$确认冻结？$') : t('$确认解冻？$'),
        onOk: () => {
          onDelete({
            id: record.id,
            status: record.status === 0 ? 1 : 0,
          })
        },
      })
    }
    if (type === 'view') {
      setIsView(true)
      setId(record.id)
      setShowModal(true)
    }
    if (type === 'copy') {
      handleCopyValue(`
      应用名：${record?.thirdAppName}
      appKey：${record?.appKey}
      appSecret：${record?.appSecret}
      `)
        .then(() => {
          message.success(t('$复制成功$'))
        })
        .catch(() => {
          message.success(t('$复制失败，请手动复制$'))
        })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['view', 'edit', 'freeze', 'copy'],
    onClick: onAction,
    fixed: 'right',
    width: 170,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.productName}】${t('$吗$')}`
    },
    render: {
      freeze: (record: any) => (record?.status === 0 ? <a>{t('$冻结$')}</a> : <a>{t('$解冻$')}</a>),
      copy: () => <a>{t('$复制应用信息$')}</a>,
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
            queryClient.fetchQuery(['appManagePage', params])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>

      <Table
        rowKey="id"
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
        id={id}
        isView={isView}
        confirmLoading={isLoading}
      />
    </Main>
  )
}
export default App
