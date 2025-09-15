/*
 * @Author: linqibin
 * @Date: 2023-05-08 08:58:57
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-17 16:47:22
 * @Description: 组织管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import LayoutWithLeft from '@/layouts/withLeft'
import LeftTree from '@/pages/setting/menu/left'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { OrgApi } from '@/api/setting'
import { useMemo, useState, useCallback } from 'react'
import { FuncButton, InvokeStatusTd, Table, Title } from '@components'
import { Form } from 'antd'
import { useColumn, useOrgTree } from '@hooks'
import { _columns, reconcileParentNode } from './const'
import SearchForm from './search'
import AddModal from './add'
import { InvokeStatusOpt } from '@/constans/status'
import { useTranslation } from 'react-i18next'
const Org: React.FC = () => {
  const { t } = useTranslation('setting')
  const queryClient = useQueryClient()
  // 获取机构树
  const { data: orgTree } = useOrgTree(['orgTree'])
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
  const [status, setStatus] = useState(-1)
  // 合并参数
  const queryParams = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      parentId,
      status: status === -1 ? undefined : status,
    }
  }, [page, searchParams, parentId, status])
  // 获取机构列表
  const { data: orgList } = useQuery(['orgList', queryParams], async () => {
    if (!queryParams.parentId) {
      return null
    }
    const res = await OrgApi.getOrgPages(queryParams)
    return res.data
  })

  //   切换左侧菜单树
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
  // 机构id
  const [orgId, setOrgId] = useState<number>()
  // 是否显示父级机构选择器
  const showParent = useMemo(() => {
    if (!orgTree || !orgId) {
      return true
    }
    const parentNode = reconcileParentNode(orgTree, orgId)
    return parentNode !== null && !!parentId
  }, [orgId, orgTree, parentId])
  //   新增编辑弹窗标记
  const [visible, setVisible] = useState(false)
  // 新增编辑表单对象
  const [form] = Form.useForm()
  // 新增
  const onAdd = () => {
    setVisible(true)
    setOrgId(undefined)
    form.setFieldsValue({
      parentId,
    })
  }
  // 图片域名
  const [imagePath, setImagePath] = useState<string>()
  // 启用/禁用
  const { mutate: invokeOrg } = useMutation(
    ['invokeOrg'],
    async (params: OrgApi.ReqInvokeOrg) => {
      return await OrgApi.invokeOrg(params)
    },
    {
      onSuccess: (data) => {
        if (data.code !== 200) {
          return
        }
        queryClient.fetchQuery(['orgTree'])
        queryClient.fetchQuery(['orgList', queryParams])
      },
    },
  )
  // 表格操作
  const onAction = (type: string, record: OrgApi.ResOrg) => {
    if (type === 'edit') {
      setVisible(true)
      setOrgId(record.orgId)
      setImagePath(record.imagePath)
      form.setFieldsValue({
        parentId: record.parentId,
        parentName: record.parentName,
        orgName: record.orgName,
        orgCode: record.orgCode,
        companyLogo: record.companyLogo,
        companyName: record.companyName,
        webTabIcon: record.webTabIcon,
        webTabName: record.webTabName,
      })
    } else if (type === 'invoke') {
      invokeOrg({
        orgId: record.orgId,
        orgName: record.orgName,
        status: record.status === 1 ? 0 : 1,
      })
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
    width: 140,
    fixed: 'right',
    actions: ['edit', 'invoke'],
    onClick: onAction,
  })

  // 新增编辑
  const { mutate, isLoading } = useMutation(
    ['addOrUpdateOrg'],
    async (params: OrgApi.ReqAddOrg | OrgApi.ReqUpdateOrg) => {
      if ('orgId' in params && params.orgId) {
        // @ts-ignore
        return await OrgApi.updateOrg(params)
      }
      return await OrgApi.addOrg(params)
    },
    {
      onSuccess: (data) => {
        if (data.code !== 200) {
          return
        }
        setVisible(false)
        queryClient.fetchQuery(['orgTree'])
        // 刷新列表
        if (orgId || page.pageNum === 1) {
          queryClient.fetchQuery(['orgList', queryParams])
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
      orgId,
    })
  }
  return (
    <LayoutWithLeft left={<LeftTree treeData={orgTree} onChange={onTreeSelect} />}>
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
        rowKey="orgId"
        columns={columns}
        dataSource={orgList?.data}
        pagination={{
          total: orgList?.total,
          current: page.pageNum,
          pageSize: page.pageSize,
        }}
        onPageChange={setPage}
      />
      <AddModal
        form={form}
        visible={visible}
        orgId={orgId}
        showParent={showParent}
        onCancel={() => setVisible(false)}
        onFinish={onFinish}
        orgTree={orgTree}
        imagePath={imagePath}
        confirmLoading={isLoading}
      />
    </LayoutWithLeft>
  )
}
export default Org
