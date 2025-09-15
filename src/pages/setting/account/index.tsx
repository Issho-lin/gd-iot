/*
 * @Author: linqibin
 * @Date: 2023-05-08 09:01:11
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 11:01:35
 * @Description: 账号管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo } from 'react'
import { Form } from 'antd'
import { AccountApi } from '@/api/setting'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Table, FuncButton, Title } from '@components'
import { useColumn } from '@hooks'
import Color from '@/utils/color'
import { InvokeStatusColorMap, InvokeStatusMap, InvokeStatusOpt } from '@/constans/status'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { useTranslation } from 'react-i18next'
import PointStatus from '@/components/status/point'
const Account: React.FC = () => {
  const { t } = useTranslation('setting')
  const queryClient = useQueryClient()
  // 获取角色列表
  const { data: rolesOpt } = useQuery(['roleList'], async () => {
    const res = await AccountApi.getAccountRoles()
    return res.data.map((item) => ({
      label: item.roleName,
      value: item.roleId,
    }))
  })
  //   分页参数
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  // 搜索参数
  const [searchParams, setSearchParams] = useState({})
  //   状态
  const [status, setStatus] = useState(-1)
  // 合并参数
  const queryParams = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      status: status === -1 ? undefined : status,
    }
  }, [page, searchParams, status])
  //   获取账号列表
  const { data: accountList, isFetching } = useQuery(['accountPages', queryParams], async () => {
    const res = await AccountApi.getAccountPages(queryParams)
    const { data } = res
    if (Array.isArray(data?.data)) {
      data.data.forEach((item) => (item.color = Color.Rgba(1)))
    }
    return data
  })
  //   状态筛选事件
  const onFilter = (opt: Options) => {
    setStatus(opt.value)
  }

  // 账号id
  const [userId, setUserId] = useState<number>()
  // 新增编辑弹窗编辑
  const [showModal, setShowModal] = useState(false)
  // 新增
  const onAdd = () => {
    setShowModal(true)
    setUserId(undefined)
  }
  // 新增编辑表单对象
  const [form] = Form.useForm()
  // 新增编辑请求
  const { isLoading: confirmLoading, mutate } = useMutation(
    ['addOrUpdateAccount'],
    async (params: AccountApi.ReqAddAccount | AccountApi.ReqUpdateAccount) => {
      // 编辑
      if ('userId' in params && params.userId) {
        return await AccountApi.updateAccount(params)
      }
      return await AccountApi.addAccount(params)
    },
    {
      onSuccess: (data) => {
        if (data.code !== 200) {
          return
        }
        setShowModal(false)
        // 编辑或处于第一页
        if (userId || page.pageNum === 1) {
          queryClient.fetchQuery(['accountPages', queryParams])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )
  // 新增编辑提交
  const onFinish = (value: any) => {
    mutate({
      ...value,
      userId,
      roleIds: value.roleIds.join(','),
    })
  }
  // 启用/禁用
  const { mutate: invoke } = useMutation(
    ['invokeAccount'],
    async (params: AccountApi.ReqInvokeAccount) => {
      return await AccountApi.invokeAccount(params)
    },
    {
      onSuccess: (res) => {
        if (res.code === 200) {
          queryClient.fetchQuery(['accountPages', queryParams])
        }
      },
    },
  )
  // 图片域名
  const [imagePath, setImagePath] = useState<string>()
  // 获取详情
  useQuery(['accountDetail', userId], async () => {
    if (!userId) {
      return null
    }
    const res = await AccountApi.getAccountDetail({
      userId,
    })
    const { data: record } = res
    if (res.code === 200 && record) {
      form.setFieldsValue({
        loginName: record.loginName,
        realName: record.realName,
        mobile: record.mobile,
        roleIds: record.roleIds?.split(',')?.map((item) => +item),
        email: record.email,
        remark: record.remark,
        headPhoto: record.headPhoto,
      })
      if (record.imagePath) {
        setImagePath(record.imagePath)
      }
    }
    return record
  })
  // 表格操作
  const onAction = (type: string, record: AccountApi.ResAccount) => {
    if (type === 'invoke') {
      invoke({
        userId: record.userId,
        status: record.status === 1 ? 0 : 1,
      })
    } else if (type === 'edit') {
      setShowModal(true)
      setUserId(record.userId)
    }
  }

  // 表格操作配置
  const [columns] = useColumn({
    columns: [
      ..._columns,
      {
        key: 'status',
        title: t('$状态$'),
        fixed: 'right',
        width: 125,
        filters: InvokeStatusOpt,
        onFilter,
        filterVal: status,
        render: (v: any) => {
          return <PointStatus color={InvokeStatusColorMap.get(v)} label={InvokeStatusMap.get(v)} />
        },
      },
    ],
    width: 140,
    actions: ['edit', 'invoke'],
    onClick: onAction,
    fixed: 'right',
  })
  return (
    <Main>
      <Title>
        <SearchForm
          rolesOpt={rolesOpt}
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['accountPages', queryParams])
          }}
          onReset={() => setStatus(-1)}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>
      <Table
        rowKey="userId"
        columns={columns}
        dataSource={accountList?.data}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: accountList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />
      <AddModal
        form={form}
        visible={showModal}
        onFinish={onFinish}
        onCancel={() => {
          setShowModal(false)
          setUserId(undefined)
        }}
        rolesOpt={rolesOpt}
        confirmLoading={confirmLoading}
        imagePath={imagePath}
        userId={userId}
      />
    </Main>
  )
}
export default Account
