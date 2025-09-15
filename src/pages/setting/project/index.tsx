/*
 * @Author: linqibin
 * @Date: 2023-05-08 08:58:16
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-17 16:47:37
 * @Description: 项目管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useMemo, useState } from 'react'
import Main from '@/layouts/main'
import { Form } from 'antd'
import { FuncButton, InvokeStatusTd, Table, Title } from '@components'
import { useColumn } from '@hooks'
import { ProjectApi } from '@/api/setting'
import { InvokeStatusOpt } from '@/constans/status'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { useTranslation } from 'react-i18next'
const Project: React.FC = () => {
  const { t } = useTranslation('setting')
  const queryClient = useQueryClient()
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
  // 列表查询
  const { isFetching, data: projectList } = useQuery(['projectList', queryParams], async () => {
    const res = await ProjectApi.getProjectPages(queryParams)
    return res.data
  })

  // 项目id
  const [projectId, setProjectId] = useState<number>()
  //   新增编辑弹窗标记
  const [visible, setVisible] = useState(false)
  // 新增编辑表单对象
  const [form] = Form.useForm()
  // 新增
  const onAdd = () => {
    setVisible(true)
    setProjectId(undefined)
  }
  // 点击编辑
  const onEdit = (record: ProjectApi.ResProject) => {
    setProjectId(record.projectId)
    setVisible(true)
    form.setFieldsValue({
      ...record,
      gnote: `${record.longitude},${record.latitude}`,
    })
  }
  // 启用/禁用
  const { mutate: onInvoke } = useMutation(
    ['invokeProject'],
    async (params: ProjectApi.ReqInvokeProject) => {
      return await ProjectApi.invokeProject(params)
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          queryClient.fetchQuery(['projectList', queryParams])
        }
      },
    },
  )
  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteProject'],
    async (params: ProjectApi.ReqDeleteProject) => {
      return await ProjectApi.deleteProject(params)
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          if (page.pageNum > 1 && projectList?.data.length === 1) {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
          } else {
            queryClient.fetchQuery(['projectList', queryParams])
          }
        }
      },
    },
  )
  // 表格操作
  const onAction = (type: string, record: ProjectApi.ResProject) => {
    switch (type) {
      case 'edit':
        onEdit(record)
        break
      case 'invoke':
        onInvoke({
          projectId: record.projectId,
          status: record.status === 1 ? 0 : 1,
        })
        break
      case 'delete':
        onDelete({
          projectId: record.projectId,
        })
        break
      default:
        break
    }
  }
  //   状态筛选事件
  const onFilter = (opt: Options) => {
    setStatus(opt.value)
  }
  // 表格配置
  const [columns] = useColumn({
    columns: [
      ..._columns,
      {
        key: 'status',
        title: t('$状态$'),
        width: 140,
        filters: InvokeStatusOpt,
        onFilter,
        filterVal: status,
        render: (v: number) => {
          return <InvokeStatusTd status={v} />
        },
      },
    ],
    width: 160,
    actions: ['invoke', 'edit', 'delete'],
    onClick: onAction,
    fixed: 'right',
  })

  // 新增编辑
  const { mutate, isLoading } = useMutation(
    ['addOrUpdateProject'],
    async (params: ProjectApi.ReqAddProject | ProjectApi.ReqUpdateProject) => {
      if ('projectId' in params && params.projectId) {
        const res = await ProjectApi.updateProject(params)
        return {
          ...res,
          type: 'update',
        }
      }
      const res = await ProjectApi.addProject(params)
      return {
        ...res,
        type: 'add',
      }
    },
    {
      onSuccess: ({ code, type }) => {
        if (code !== 200) {
          return
        }
        setVisible(false)
        if (type === 'update' || page.pageNum === 1) {
          queryClient.fetchQuery(['projectList', queryParams])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )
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
          }}
          onReset={() => setStatus(-1)}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>
      <Table
        rowKey="projectId"
        columns={columns}
        dataSource={projectList?.data}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: projectList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />
      <AddModal
        visible={visible}
        projectId={projectId}
        form={form}
        onSubmit={mutate}
        onCancel={() => setVisible(false)}
        confirmLoading={isLoading}
      />
    </Main>
  )
}
export default Project
