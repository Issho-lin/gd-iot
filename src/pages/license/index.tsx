/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2024-11-26 09:48:02
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-27 09:05:38
 * @Description: License授权中心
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
import { Form, Modal } from 'antd'
import { LicenseApi } from '@/api/'
import dayjs from 'dayjs'
import RenewalModal from './renewal'
import { useTranslation } from 'react-i18next'
const LicenseCenter: React.FC = () => {
  const { t } = useTranslation('license')
  const queryClient = useQueryClient()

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
  const { isFetching, data: licenseCenterList } = useQuery(
    ['licenseCenterPage', params],
    async () => {
      const res: any = await LicenseApi.getLicenseCenterAppPages(params)
      return (
        res.data || {
          records: [],
          total: 0,
        }
      )
    },
  )

  // 新增
  const [showModal, setShowModal] = useState(false)
  const onAdd = () => {
    setShowModal(true)
  }
  const [form] = Form.useForm()
  const onAddCancel = useCallback(() => {
    setShowModal(false)
    form.resetFields()
  }, [form])

  // 新增
  const onAddFinish = useCallback(() => {
    onAddCancel()
    form.resetFields()
    setPage((p) => ({
      ...p,
      pageNum: 1,
    }))
    queryClient.fetchQuery(['licenseCenterPage', params])
  }, [form, onAddCancel, params, queryClient])

  //续约
  const [expireDate, setExpireDate] = useState('')
  const [renewalForm] = Form.useForm()
  const [renewalId, setRenewalId] = useState()
  const [showRenewalModal, setShowRenewalModal] = useState(false)
  const onRenewalCancel = useCallback(() => {
    setShowRenewalModal(false)
    renewalForm.resetFields()
    setRenewalId(undefined)
    setExpireDate('')
  }, [renewalForm])
  const { mutate: onRenewalFinish } = useMutation(
    ['changeLincenseStatus'],
    async (param: { id: number; expireDate: string }) => {
      const res = await LicenseApi.renewalLincenseCenter(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        onRenewalCancel()
        renewalForm?.resetFields()
        queryClient.fetchQuery(['licenseCenterPage', params])
      },
    },
  )

  // 启用/禁用
  const { mutate: onInvoke } = useMutation(
    ['changeLincenseStatus'],
    async (param: { id: number; status: boolean }) => {
      const res = await LicenseApi.changeLincenseStatus(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['licenseCenterPage', params])
      },
    },
  )

  // 导出
  const { mutate: onExport } = useMutation(
    ['exportLincenseCenter'],
    async (param: { id: number }) => {
      const res: any = await LicenseApi.exportLincenseCenter(param)
      if (res.code !== 200) {
        return
      }
      const str = res?.data
      const url = URL.createObjectURL(new Blob([str]))
      const a = document.createElement('a')
      a.href = url
      a.download = 'license-' + dayjs()?.endOf('day')?.set('millisecond', 0)?.valueOf() + '.lic'
      a.rel = 'noopener'
      a.click()
    },
  )

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'invoke') {
      //二次确认
      Modal.confirm({
        title: !!record.status
          ? t('$您确认要禁用该授权信息吗？$')
          : t('$您确认要启用该授权信息吗？$'),
        onOk: () => {
          onInvoke({
            id: record.id,
            status: !record.status,
          })
        },
      })
    }
    if (type === 'export') {
      onExport({
        id: record.id,
      })
    }
    if (type === 'renewal') {
      setExpireDate(record.expireDate)
      setShowRenewalModal(true)
      setRenewalId(record.id)
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['export', 'invoke', 'renewal'],
    onClick: onAction,
    fixed: 'right',
    width: 170,
    render: {
      invoke: (record: any) => (!!record?.status ? <a>{t('$禁用$')}</a> : <a>{t('$启用$')}</a>),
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
            queryClient.fetchQuery(['licenseCenterPage', params])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={licenseCenterList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: licenseCenterList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <AddModal
        form={form}
        visible={showModal}
        onFinish={onAddFinish}
        onCancel={onAddCancel}
        onExport={onExport}
      />

      <RenewalModal
        form={renewalForm}
        visible={showRenewalModal}
        onFinish={onRenewalFinish}
        onCancel={onRenewalCancel}
        originExpireDate={expireDate}
        id={renewalId}
      />
    </Main>
  )
}
export default LicenseCenter
