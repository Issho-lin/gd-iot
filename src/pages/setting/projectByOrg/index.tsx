/*
 * @Author: linqibin
 * @Date: 2023-05-08 08:58:57
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-16 16:53:54
 * @Description: 组织管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import LayoutWithLeft from '@/layouts/withLeft'
import LeftTree from './left'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { OrgApi, ProjectByOrgApi } from '@/api/setting'
import { useMemo, useState, useCallback } from 'react'
import { FuncButton, Table, Title } from '@components'
import { Form, Modal } from 'antd'
import { useColumn } from '@hooks'
import { _columns } from './const'
import SearchForm from './search'
import AddModal from './add'
import Detail from './detail'
import { useTranslation } from 'react-i18next'
const Org: React.FC = () => {
  const { t } = useTranslation('setting')
  const queryClient = useQueryClient()
  //   分页参数
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  // 搜索参数
  const [searchParams, setSearchParams] = useState({})
  //   父级id
  const [parentId, setParentId] = useState<number>(0)
  //   状态
  // const [status, setStatus] = useState(-1)
  // 合并参数
  const queryParams = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      orgId: parentId,
      // status: status === -1 ? undefined : status,
    }
  }, [page, searchParams, parentId])

  // 获取项目列表
  const { data: projectList } = useQuery(['projectList', queryParams], async () => {
    if (!queryParams.orgId) {
      return {
        records: [],
        total: 0,
      }
    }
    const res: any = await ProjectByOrgApi.getProjectPage(queryParams)
    return res.data
  })

  // 切换机构
  const onTreeSelect = useCallback((key: React.Key) => {
    if (!key) {
      return
    }
    setParentId(key as number)
    setPage((p) => ({
      ...p,
      pageNum: 1,
    }))
  }, [])
  // 项目id
  const [projectId, setProjectId] = useState<number>()

  // 新增编辑弹窗标记
  const [visible, setVisible] = useState(false)
  // 新增编辑表单对象
  const [form] = Form.useForm()
  // 新增
  const onAdd = () => {
    setVisible(true)
    setProjectId(undefined)
    form.setFieldsValue({
      orgId: parentId,
    })
  }

  //详情
  const [detailVisible, setDetailVisible] = useState(false)
  const onCancel = useCallback(() => {
    setDetailVisible(false)
  }, [])

  // 表格操作
  const onAction = (type: string, record: any) => {
    if (type === 'edit') {
      setVisible(true)
      setProjectId(record.projectId)
      form.setFieldsValue({
        ...record,
        // region: [record.province, record.city, record.district],
        // regionInfo: [
        //   {
        //     key: record.provinceCode,
        //     title: record.province,
        //   },
        //   {
        //     key: record.cityCode,
        //     title: record.city,
        //   },
        //   {
        //     key: record.districtCode,
        //     title: record.district,
        //   },
        // ],
      })
    }
    if (type === 'view') {
      setDetailVisible(true)
      setProjectId(record.projectId)
    }
    if (type === 'synchro') {
      Modal.confirm({
        title: t('$同步$'),
        content: t('$确定同步吗？$'),
        onOk: async () => {
          const res = await ProjectByOrgApi.synProject({
            projectCode: record.projectCode,
            sourceType: record.sourceType,
          })
          if (res.code === 200) {
            queryClient.fetchQuery(['projectList', queryParams])
          }
        },
      })
    }
    if (type === 'freeze') {
      Modal.confirm({
        title: t('$冻结$'),
        content: t('$确定冻结吗？$'),
        onOk: async () => {
          const res = await ProjectByOrgApi.changeProject({
            status: record.status === 1 ? 0 : 1,
            projectId: record.projectId,
          })
          if (res.code === 200) {
            queryClient.fetchQuery(['projectList', queryParams])
          }
        },
      })
    }
  }
  // // 状态筛选事件
  // const onFilter = (opt: Options) => {
  //   setStatus(opt.value)
  // }

  // 表格配置
  const [columns] = useColumn({
    columns: [
      ..._columns,
      // {
      //   key: 'status',
      //   title: '状态',
      //   width: 140,
      //   filters: InvokeStatusOpt,
      //   onFilter,
      //   filterVal: status,
      //   render: (v: number) => {
      //     return <InvokeStatusTd status={v} />
      //   },
      // },
    ],

    width: 160,
    actions: ['view', 'freeze', 'synchro', 'edit'],
    onClick: onAction,
    fixed: 'right',
    render: {
      freeze: (record: any) => (record?.status === 1 ? <a>{t('$冻结$')}</a> : <a>{t('$解冻$')}</a>),
      edit: (record: any) => (record?.sourceType === 'GEMDALE_CLOUD' ? null : <a>{t('$编辑$')}</a>),
      synchro: (record: any) => (record?.sourceType === 'IOT' ? null : <a>{t('$同步$')}</a>),
    },
    disabled: (item, record: any) => {
      return record?.status !== 1 && item === 'edit'
    },
  })

  // 新增编辑
  const { mutate, isLoading } = useMutation(
    ['addOrUpdateProject'],
    async (params: ProjectByOrgApi.ReqAddProject | ProjectByOrgApi.ReqAddProject) => {
      if ('projectId' in params && params.projectId) {
        // @ts-ignore
        return await ProjectByOrgApi.updateProject(params)
      }
      return await ProjectByOrgApi.addProject(params)
    },
    {
      onSuccess: (data) => {
        if (data.code !== 200) {
          return
        }
        setVisible(false)
        queryClient.fetchQuery(['orgTree'])
        // 刷新列表
        if (projectId || page.pageNum === 1) {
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
  // 新增编辑提交
  const onFinish = (value: any) => {
    mutate({
      ...value,
      projectId,
    })
  }
  return (
    <LayoutWithLeft left={<LeftTree onChange={onTreeSelect} />}>
      <Title>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['projectList', queryParams])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>
      <Table
        rowKey="projectId"
        columns={columns}
        dataSource={projectList?.records}
        pagination={{
          total: projectList?.total,
          current: page.pageNum,
          pageSize: page.pageSize,
        }}
        onPageChange={setPage}
      />
      <AddModal
        form={form}
        visible={visible}
        onCancel={() => setVisible(false)}
        confirmLoading={isLoading}
        projectId={projectId}
        onSubmit={onFinish}
      />
      <Detail onCancel={onCancel} visible={detailVisible} projectId={projectId} />
    </LayoutWithLeft>
  )
}
export default Org
