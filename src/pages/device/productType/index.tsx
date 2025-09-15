/*
 * @Author: linqibin
 * @Date: 2023-05-08 08:58:57
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-11 17:20:43
 * @Description: 组织管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import LayoutWithLeft from '@/layouts/withLeft'
import LeftTree from './left'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { productType } from '@/api/device'
import { useMemo, useState, useCallback } from 'react'
import { FuncButton, Table, Title } from '@components'
import { Button, Form, Modal, message } from 'antd'
import { useColumn } from '@hooks'
import { _columns } from './const'
import SearchForm from './search'
import AddModal from './add'
import { useTranslation } from 'react-i18next'
const ProductType: React.FC = () => {
  const { t } = useTranslation('device')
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

  // 合并参数
  const queryParams = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      sceneTypeId: parentId !== -1 ? parentId : undefined,
    }
  }, [page, searchParams, parentId])

  // 获取产品分类列表
  const { data: productTypeList } = useQuery(['productTypeList', queryParams], async () => {
    const res: any = await productType.getProductTypePage(queryParams)
    return res.data
  })

  // 切换场景
  const onTreeSelect = useCallback((id: any) => {
    if (!id) {
      return
    }
    setParentId(id)
    setPage((p) => ({
      ...p,
      pageNum: 1,
    }))
  }, [])
  // 项目id
  const [productTypeId, setProductTypeId] = useState<number>()

  // 新增编辑弹窗标记
  const [visible, setVisible] = useState(false)
  // 新增编辑表单对象
  const [form] = Form.useForm()
  // 新增
  const onAdd = () => {
    setVisible(true)
    setProductTypeId(undefined)
    form.setFieldsValue({
      sceneTypeId: parentId !== -1 ? parentId : undefined,
    })
  }

  // 表格操作
  const onAction = async (type: string, record: any) => {
    if (type === 'edit') {
      setVisible(true)
      setProductTypeId(record.id)
      form.setFieldsValue({
        ...record,
        sceneTypeId: record?.sceneTypeId,
      })
    }
    if (type === 'delete') {
      const res = await productType.deleteProductType({
        productTypeId: record.id,
      })
      if (res.code === 200) {
        queryClient.fetchQuery(['scenelist'])
        queryClient.fetchQuery(['productTypeList', queryParams])
        message.success(t('$成功$'))
      }
    }
  }
  // 表格配置
  const [columns] = useColumn({
    columns: _columns,
    width: 120,
    actions: ['delete', 'edit'],
    onClick: onAction,
    fixed: 'right',
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.productTypeName}】${t('$吗$')}`
    },
    disabled: (item, record: any) => {
      return record?.id === 122150438665540 && (item === 'edit' || item === 'delete')
    },
  })

  // 新增编辑
  const { mutate, isLoading } = useMutation(
    ['addOrUpdateProject'],
    async (params: productType.AddOrUpdataProductTypeParam) => {
      if ('productTypeId' in params && params.productTypeId) {
        // @ts-ignore
        return await productType.updataProductType(params)
      }
      return await productType.addProductType(params)
    },
    {
      onSuccess: (data) => {
        if (data.code !== 200) {
          return
        }
        setVisible(false)
        queryClient.fetchQuery(['scenelist'])
        // 刷新列表
        if (productTypeId || page.pageNum === 1) {
          queryClient.fetchQuery(['productTypeList', queryParams])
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
            queryClient.fetchQuery(['productTypeList', queryParams])
          }}
        />
        <FuncButton
          code={['add']}
          render={{
            add: (
              <Button type="primary" onClick={onAdd} disabled={parentId === 122147421139972}>
                {t('$新增$')}
              </Button>
            ),
          }}
        />
      </Title>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={productTypeList?.records}
        pagination={{
          total: productTypeList?.total,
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
        productTypeId={productTypeId}
        onSubmit={onFinish}
      />
    </LayoutWithLeft>
  )
}
export default ProductType
