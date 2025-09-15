/*
 * @Author: linqibin
 * @Date: 2023-05-08 09:02:48
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 16:53:49
 * @Description: 菜单管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useMemo, useState, useCallback } from 'react'
import LayoutWithLeft from '@/layouts/withLeft'
import { Form } from 'antd'
import { MenuApi } from '@/api/setting'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { buildMenuTree } from '@/utils/tree'
import { FuncButton, Table, Title } from '@components'
import { useColumn } from '@hooks'
import LeftTree from './left'
import SearchForm from './search'
import { _columns } from './const'
import AddModal from './add'
import { useUserResStore } from '@store/user'
import { useTranslation } from 'react-i18next'
const Menu: React.FC = () => {
  const { t } = useTranslation('setting')
  // 获取菜单树
  const { data: menuTree } = useQuery(['menuTree'], async () => {
    const res = await MenuApi.getMenuTree()
    const { code, data } = res
    if (code === 200 && data) {
      return buildMenuTree(data)
    }
    return []
  })
  const getUserRes = useUserResStore((state) => state.getUserRes)

  //   分页参数
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  // 搜索参数
  const [searchParams, setSearchParams] = useState({})
  //   父级id
  const [parentId, setParentId] = useState<string>()
  //   是否拥有子节点
  const [hasChildren, setHasChildren] = useState(false)
  // 合并参数
  const queryParams = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      parentId,
    }
  }, [page, searchParams, parentId])
  const queryClient = useQueryClient()
  //   获取菜单列表
  const { isFetching, data: menuList } = useQuery(['menuList', queryParams], async () => {
    const res = await MenuApi.getMenuPages(queryParams)
    return res.data
  })

  //   菜单id
  const [resId, setResId] = useState<string>()
  //   新增编辑弹窗标记
  const [visible, setVisible] = useState(false)
  // 新增编辑表单对象
  const [form] = Form.useForm()
  //   新增
  const onAdd = () => {
    setVisible(true)
    setHasChildren(false)
    setResId(undefined)
    form.setFieldsValue({
      parentId,
    })
  }
  //   获取菜单详情
  const { mutate: getMenuDetail } = useMutation(
    ['menuDetail'],
    async (params: { resId: string }) => {
      return await MenuApi.getMenuDetail(params)
    },
    {
      onSuccess: (res) => {
        const { code, data } = res
        if (code === 200) {
          setHasChildren(!!data?.children?.length)
          setVisible(true)
          form.setFieldsValue({
            operate: data?.operate?.map((item) => item.resCode),
            enName: data?.enName,
          })
        }
      },
    },
  )
  // 启用/禁用
  const { mutate: invokeMenu } = useMutation(
    ['invokeMenu'],
    async (params: MenuApi.ReqInvokeMenu) => {
      return await MenuApi.invokeMenu(params)
    },
    {
      onSuccess: (data) => {
        if (data.code === 200) {
          queryClient.fetchQuery(['menuList', queryParams])
          queryClient.fetchQuery(['menuTree'])
          getUserRes()
        }
      },
    },
  )
  // 表格操作
  const onAction = (type: string, record: MenuApi.ResMenu) => {
    if (type === 'edit') {
      getMenuDetail({
        resId: record.resId,
      })
      setResId(record.resId)
      form.setFieldsValue({
        parentId: record.parentId,
        resName: record.resName,
        sort: record.sort,
        resUrl: record.resUrl,
        resCode: record.resCode,
      })
    } else if (type === 'invoke') {
      invokeMenu({
        resId: record.resId,
        status: +!record.status,
      })
    }
  }
  // 表格配置
  const [columns] = useColumn({
    columns: _columns,
    width: 110,
    actions: ['edit', 'invoke'],
    onClick: onAction,
    fixed: 'right',
  })
  //   切换左侧菜单树
  const onTreeSelect = useCallback((key: React.Key) => {
    setParentId(key as string)
    setPage((p) => ({
      ...p,
      pageNum: 1,
    }))
  }, [])

  //   新增编辑
  const { mutate, isLoading } = useMutation(
    ['addOrUpdateMenu'],
    async (params: MenuApi.ReqAddMenu | MenuApi.ReqUpdateMenu) => {
      if ('resId' in params && params.resId) {
        return await MenuApi.updateMenu(params)
      }
      return await MenuApi.addMenu(params)
    },
    {
      onSuccess: (data) => {
        if (data.code !== 200) {
          return
        }
        setVisible(false)
        getUserRes()
        queryClient.fetchQuery(['menuTree'])
        // 编辑或处于第一页
        if (resId || page.pageNum === 1) {
          queryClient.fetchQuery(['menuList', queryParams])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  //   新增编辑提交
  const onSubmit = (value: any) => {
    mutate({
      ...value,
      resId,
    })
  }
  return (
    <LayoutWithLeft
      left={<LeftTree treeData={menuTree} onChange={onTreeSelect} title={t('$所有菜单$')} />}
    >
      <Title>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['menuList', queryParams])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>
      <Table
        rowKey="resId"
        columns={columns}
        dataSource={menuList?.data}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: menuList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />
      <AddModal
        form={form}
        visible={visible}
        treeData={menuTree}
        resId={resId}
        hasChildren={hasChildren}
        onSubmit={onSubmit}
        onCancel={() => setVisible(false)}
        confirmLoading={isLoading}
      />
    </LayoutWithLeft>
  )
}
export default Menu
