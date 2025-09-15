/* eslint-disable require-await */
/*
 * @Author: liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-09 14:46:21
 * @Description: 物模型管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo, useEffect } from 'react'
import { FuncButton, Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import SearchForm from './search'
import { associationColumns } from './const'
import { Button, Form, Modal, Radio, Select, message } from 'antd'
import { DeviceApi } from '@/api/device'
import styles from './association.module.less'
import { AdapterApi } from '@/api/devlop'
import ModelSelect from '@/components/select/model'
import { useTranslation } from 'react-i18next'
const Association: React.FC<{
  activeKey: string
}> = ({ activeKey }) => {
  const { t } = useTranslation('develop')
  const queryClient = useQueryClient()
  const { i18n } = useTranslation()

  // 获取产品列表
  const { data: productList } = useQuery(['productList'], async () => {
    const res = await DeviceApi.getProductPage({})
    return (
      res.data?.map((item: any) => ({
        label: item.productName,
        value: item.productKey,
        nodeType: item.nodeType,
      })) || []
    )
  })

  // 获取适配器类型列表
  const { data: adapterTypeList } = useQuery(['adapterTypeList'], async () => {
    const res: any = await AdapterApi.getAllAdapterType()
    return (
      res.data?.map((item: any) => ({
        label: item.desc,
        value: item.type,
      })) || []
    )
  })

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
      orders: 'create_time.desc',
    }
  }, [page, searchParams])

  // 获取列表
  const { isFetching, data: productLkAdapterList } = useQuery(
    ['ProductLkAdapterPage', params],
    async () => {
      const res: any = await AdapterApi.getProductLkAdapterPage(params)
      return res.data
    },
  )
  useEffect(() => {
    queryClient.fetchQuery(['ProductLkAdapterPage', params])
  }, [activeKey, params, queryClient])

  // 新增
  const [form] = Form.useForm()
  const [showModal, setShowModal] = useState(false)
  const onAdd = () => {
    setShowModal(true)
    form.setFieldValue('isAdapter', false)
  }
  const onModalCancel = () => {
    setShowModal(false)
    form.resetFields()
  }

  // 新增接口
  const { mutate: onAddFinish } = useMutation(
    ['addProductPage'],
    async (param: AdapterApi.addProductLkAdapterSubscribe) => {
      const res: any = await AdapterApi.addProductLkAdapter(param)
      return {
        code: res.code,
        data: res.data,
      }
    },
    {
      onSuccess: ({ code, data }) => {
        if (code !== 200) {
          return
        }
        if (data.length !== 0) {
          const name = productList
            ?.filter((item: any) => data?.includes(item.value))
            .map((item: any) => item.label)
            ?.join(',')
          message.error(t('$以下$') + name + t('$产品已经绑定过适配器类型，无需重复绑定$'))
        }
        setShowModal(false)
        form.resetFields()
        if (page.pageNum === 1) {
          queryClient.fetchQuery(['ProductLkAdapterPage', params])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deletePage'],
    async (param: AdapterApi.deleteSubscribe) => {
      return await AdapterApi.deleteAdapter(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && productLkAdapterList?.data.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['ProductLkAdapterPage', params])
        }
      },
    },
  )
  const onFormFinish = (value: any) => {
    console.log(value)
    onAddFinish({
      ...value,
      productNames: productList
        ?.filter((item: any) => value?.productKeys?.includes(item.value))
        .map((item: any) => item.label),
    })
  }

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    if (type === 'delete') {
      onDelete({
        id: record.id,
        productKey: record.productKey,
        adapterType: record.adapterType,
        isAdapter: record.isAdapter,
      })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: associationColumns,
    actions: ['delete'],
    onClick: onAction,
    fixed: 'right',
    deleteTip: (record: any) => {
      //确认删除【产品A】与【适配器1】的绑定关系？
      return i18n.language === 'zh_CN'
        ? `确认删除【${record.productName}】与【${record.adapterTypeName}】的绑定关系吗？`
        : `Are you sure you want to delete the binding relationship between 【${record.productName}】 and 【${record.adapterTypeName}】?`
    },
    width: 100,
  })
  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          marginBottom: '12px',
        }}
      >
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['ProductLkAdapterPage', params])
          }}
          activeKey={activeKey}
          adapterTypeList={adapterTypeList}
        />
        <FuncButton
          code={['add']}
          render={{
            add: (
              <Button type="primary" onClick={onAdd}>
                {t('$新增关联关系$')}
              </Button>
            ),
          }}
        />
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={productLkAdapterList?.records}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: productLkAdapterList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <Modal
        open={showModal}
        onOk={() => form.submit()}
        onCancel={onModalCancel}
        title={t('$新增绑定关系$')}
        className={styles.association}
      >
        <Form form={form} onFinish={onFormFinish}>
          <Form.Item
            name="productKeys"
            label={t('$产品$')}
            rules={[
              {
                required: true,
                message: t('$请选择产品$'),
              },
            ]}
          >
            <ModelSelect mode="multiple" />
          </Form.Item>
          <Form.Item
            name="adapterType"
            label={t('$适配器类型$')}
            rules={[
              {
                required: true,
                message: t('$请选择适配器类型$'),
              },
            ]}
          >
            <Select
              placeholder={t('$请选择适配器类型$')}
              options={adapterTypeList}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
          <Form.Item
            name="isAdapter"
            label={t('$是否创建实例$')}
            rules={[
              {
                required: true,
                message: t('$请选择是否创建实例$'),
              },
            ]}
          >
            <Radio.Group defaultValue={false}>
              <Radio value={true}>{t('$是$')}</Radio>
              <Radio value={false}>{t('$否$')}</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
export default Association
