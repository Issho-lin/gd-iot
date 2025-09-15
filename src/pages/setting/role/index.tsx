/*
 * @Author: linqibin
 * @Date: 2023-05-08 09:03:49
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 16:52:27
 * @Description: 角色配置
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { FuncButton, Table, Title } from '@components'
import { useColumn } from '@hooks'
import { RoleApi } from '@/api/setting'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Form } from 'antd'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'

const Role: React.FC = () => {
  //   分页参数
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  // 搜索参数
  const [searchParams, setSearchParams] = useState({})
  // 合并参数
  const queryParams = useMemo(() => {
    return {
      ...page,
      ...searchParams,
    }
  }, [page, searchParams])

  const queryClient = useQueryClient()
  // 获取角色列表
  const { data: roleList, isFetching } = useQuery(['roleList', queryParams], async () => {
    const res = await RoleApi.getRolePages(queryParams)
    return res.data
  })
  //   角色id
  const [roleId, setRoleId] = useState<number>()
  //   新增授权表单对象
  const [form] = Form.useForm()
  //   新增授权弹窗标记
  const [visible, setVisible] = useState(false)
  //  新增
  const onAdd = () => {
    setVisible(true)
    setRoleId(undefined)
    form.resetFields()
  }
  // 角色删除
  const { mutate: deleteRole } = useMutation(
    ['deleteRole'],
    async (params: { roleId: number }) => {
      return await RoleApi.deleteRole(params)
    },
    {
      onSuccess: (data) => {
        if (data.code === 200) {
          // 页面大于1并且当前页只有一条数据，删除后要自动往前跳一页
          if (page.pageNum > 1 && roleList?.data.length === 1) {
            setPage((p) => ({
              ...p,
              pageNum: p.pageNum - 1,
            }))
          } else {
            queryClient.fetchQuery(['roleList', queryParams])
          }
        }
      },
    },
  )
  // 表格操作
  const onAction = (type: string, record: RoleApi.ResRole) => {
    console.log(type, record)
    if (type === 'auth') {
      setVisible(true)
      setRoleId(record.roleId)
      form.setFieldsValue({
        roleName: record.roleName,
        remarks: record.remarks,
      })
    } else if (type === 'delete') {
      deleteRole({
        roleId: record.roleId,
      })
    }
  }
  // 表格配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['auth', 'delete'],
    width: 140,
    onClick: onAction,
    fixed: 'right',
  })
  //   新增/授权
  const { mutate, isLoading } = useMutation(
    ['addOrAuth'],
    async (params: RoleApi.ReqAddRole | RoleApi.ReqUpdateRole) => {
      if ('roleId' in params && params.roleId) {
        // 授权
        return await RoleApi.updateRole(params)
      }
      return await RoleApi.addRole(params)
    },
    {
      onSuccess: (data) => {
        if (data.code !== 200) {
          return
        }
        setVisible(false)
        // 编辑或者表格当前位于第一页，刷新当前页，否则跳转到第一页
        if (roleId || page.pageNum === 1) {
          queryClient.fetchQuery(['roleList', queryParams])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  //   新增授权提交
  const onFinish = (value: any) => {
    mutate({
      ...value,
      roleId,
      organIds: value.organIds?.map((item: { value: number }) => item.value),
    })
  }
  return (
    <Main>
      <Title>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({ ...p, pageNum: 1 }))
            setSearchParams(v)

            queryClient.fetchQuery(['roleList', queryParams])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>
      <Table
        rowKey="roleId"
        columns={columns}
        dataSource={roleList?.data}
        onPageChange={setPage}
        loading={isFetching}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: roleList?.total,
        }}
      />
      <AddModal
        form={form}
        roleId={roleId}
        visible={visible}
        onCancel={() => setVisible(false)}
        onFinish={onFinish}
        confirmLoading={isLoading}
      />
    </Main>
  )
}
export default Role
