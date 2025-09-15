/*
 * @Author:liuyue
 * @Date: 2023-05-15 15:05:50
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:28:20
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo, useCallback } from 'react'
import { Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { devicecolumns } from './const'
import { DeviceApi, TagApi } from '@/api/device'
import { useNavigate } from 'react-router-dom'
import { Button, Form, Input, Select } from 'antd'
import AddModal from '../management/add'
import { useTranslation } from 'react-i18next'
import { DeviceStatusOpt } from '@/constans/device'
const Device: React.FC<{
  productKey: string
  fetchProductList: () => void
}> = ({ productKey, fetchProductList }) => {
  const { t } = useTranslation('device')
  const [form] = Form.useForm()
  const [searchParams, setSearchParams] = useState({})

  // 列表
  const queryClient = useQueryClient()
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
      productKey: productKey,
    }
  }, [page, productKey, searchParams])

  // 获取列表
  const { isFetching, data: deviceList } = useQuery(['deviceList', params], async () => {
    if (!productKey) return
    const res = await DeviceApi.getDevicePage(params)
    return res.data
  })
  const fetchDeviceList = useCallback(() => {
    queryClient.fetchQuery(['deviceList', params])
  }, [params, queryClient])

  // 编辑
  const [showModal, setShowModal] = useState(false)
  const [detailData, setDetailData] = useState<any>(null)
  const [editForm] = Form.useForm()

  // 删除设备
  const { mutate: onDelete } = useMutation(
    ['deleteDevicePage'],
    async (param: { did: number }) => {
      return await DeviceApi.deleteDevicePage(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && deviceList?.data.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          fetchDeviceList()
          fetchProductList()
        }
      },
    },
  )
  const handleSearch = () => {
    setSearchParams({
      ...form.getFieldsValue(),
    })
    fetchDeviceList()
  }
  const handleReset = () => {
    setSearchParams({})
    fetchDeviceList()
  }
  const navigateTo = useNavigate()
  // 表格操作事件
  const onAction = (type: string, record: any) => {
    switch (type) {
      case 'delete':
        onDelete({
          did: record.did,
        })
        break
      case 'detail':
        //跳转到设备管理页面 并携带参数productKey&did
        navigateTo(`/device/management?did=${record.did}&isModelDevice=true`)
        break
      case 'edit':
        setShowModal(true)
        setDetailData(record)
        editForm.setFieldsValue({
          ...record,
          tagIds: record?.tags?.map((item: any) => item.tagId),
        })
        break
      default:
        break
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: devicecolumns,
    actions: ['delete', 'detail', 'edit'],
    onClick: onAction,
    fixed: 'right',
    width: 160,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.deviceName}】${t('$吗$')}`
    },
  })
  const tagParams = useMemo(() => {
    return {
      pageNum: 1,
      pageSize: 1000,
      tagType: 'DEVICE',
      orders: 'create_time.desc',
    }
  }, [])
  // 标签下拉
  const { data: tagOption } = useQuery(['tagPage', tagParams], async () => {
    const res: any = await TagApi.getTagPage(tagParams)
    const op = res.data?.records?.map((item: { tagName: any; id: any }) => {
      return {
        label: item.tagName,
        value: item.id,
      }
    })
    return op
  })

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

  // 编辑接口
  const { mutate: onAddOrUpdataFinish, isLoading } = useMutation(
    ['addOrUpdatDevicePage'],
    async (param: DeviceApi.ReqAddDevice) => {
      const res = await DeviceApi.updateDevice(param)
      return {
        code: res.code,
        type: 'edit',
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        setShowModal(false)
        form.resetFields()
        fetchDeviceList()
      },
    },
  )
  return (
    <>
      <div
        style={{
          marginBottom: '26px',
          marginTop: '16px',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <Form layout="inline" form={form}>
          <Form.Item name="queryParam">
            <Input
              placeholder={t('$请输入设备名称/设备ID/系统ID$')}
              style={{
                width: 220,
              }}
              maxLength={30}
            />
          </Form.Item>

          <Form.Item name="onlineStatus">
            <Select
              options={DeviceStatusOpt}
              placeholder={t('$请选择设备在线状态$')}
              style={{
                width: 180,
              }}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" onClick={handleSearch}>
              {t('$搜索$')}
            </Button>
          </Form.Item>
          <Form.Item>
            <Button htmlType="reset" type="primary" onClick={handleReset}>
              {t('$重置$')}
            </Button>
          </Form.Item>
        </Form>
      </div>

      <Table
        rowKey="did"
        columns={columns}
        dataSource={deviceList?.data || []}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: deviceList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <AddModal
        form={editForm}
        visible={showModal}
        onFinish={onAddOrUpdataFinish}
        onCancel={() => {
          setShowModal(false)
          setDetailData(null)
          editForm.resetFields()
        }}
        detailData={detailData}
        confirmLoading={isLoading}
        productList={productList}
        tagOption={tagOption}
      />
    </>
  )
}
export default Device
