/*
 * @Author:liuyue
 * @Date: 2023-05-15 15:05:50
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-16 10:43:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo, useCallback } from 'react'
import { Table } from '@components'
import { useColumn } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { parameterColumns } from './const'
import { DeviceApi, ModelApi } from '@/api/device'
import { Button, Form, Input, Modal, message } from 'antd'
import { useTranslation } from 'react-i18next'
const DynamicParameter: React.FC<{
  productKey: string
  fetchProductList: () => void
}> = ({ productKey, fetchProductList }) => {
  const { t } = useTranslation('device')
  const [form] = Form.useForm()

  // 列表
  const queryClient = useQueryClient()
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const params = useMemo(() => {
    return {
      ...page,
      productKey: productKey,
    }
  }, [page, productKey])

  // 获取列表
  const { isFetching, data: deviceList } = useQuery(['dynamicParameterList', params], async () => {
    if (!productKey) return
    const res: any = await ModelApi.getProductParameterPage(params)
    return res.data
  })
  const fetchDeviceList = useCallback(() => {
    queryClient.fetchQuery(['dynamicParameterList', params])
  }, [params, queryClient])

  // 删除设备
  const { mutate: onDelete } = useMutation(
    ['deleteProductParameter'],
    async (param: { id: number }) => {
      const res = await ModelApi.deleteProductParameter(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && deviceList?.records.length === 1) {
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

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    switch (type) {
      case 'delete':
        onDelete({
          id: record.id,
        })
        break
      default:
        break
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: parameterColumns,
    actions: ['delete'],
    onClick: onAction,
    fixed: 'right',
    width: 160,
    deleteTip: (record: any) => {
      return `${t('$确认删除$')}【${record.parameterName}】${t('$吗$')}`
    },
  })

  // 新增
  const [showModal, setShowModal] = useState(false)
  const [addForm] = Form.useForm()
  const handleAdd = () => {
    setShowModal(true)
  }
  const { mutate: onAddApi } = useMutation(
    ['addParameterPage'],
    async (param: ModelApi.addProductParameterPageParam) => {
      const res = await ModelApi.addProductParameterPage(param)
      return {
        code: res.code,
      }
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        addForm.resetFields()
        setShowModal(false)
        fetchDeviceList()
      },
    },
  )
  const onAddFinish = useCallback(
    (values: any) => {
      if (!productKey) return
      onAddApi({
        productKey: productKey,
        ...values,
      })
    },
    [onAddApi, productKey],
  )
  const onValidatorNameChange = useCallback(
    (e: any, key: string) => {
      //截取出支持中英文和数字及-（）/ . #
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前64个字符
      const newValue = value.slice(0, 64)
      addForm.setFieldsValue({
        [key]: newValue,
      })
    },
    [addForm],
  )
  const onValidatorCodeChange = useCallback(
    (e: any, key: string) => {
      //截取出支持英文和数字及-（）/ . #
      const reg = /[a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 65)
      addForm.setFieldsValue({
        [key]: newValue,
      })
    },
    [addForm],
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
        <Button onClick={handleAdd} type="primary">
          {t('$新增$')}
        </Button>
      </div>

      <Table
        rowKey="did"
        columns={columns}
        dataSource={deviceList?.records || []}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: deviceList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />

      <Modal
        title={t('$新增动参$')}
        open={showModal}
        width={740}
        onOk={() => addForm.submit()}
        onCancel={() => {
          addForm.resetFields()
          setShowModal(false)
        }}
      >
        <Form
          form={addForm}
          onFinish={onAddFinish}
          labelCol={{
            span: 6,
          }}
          wrapperCol={{
            span: 16,
          }}
        >
          <Form.Item
            name="parameterName"
            label={t('$动参名称$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$支持中英文和数字及-（）/ . #$')}
              maxLength={64}
              onBlur={(e) => onValidatorNameChange(e, 'name')}
              showCount
            />
          </Form.Item>
          <Form.Item
            name="parameterIdentify"
            label={t('$动参标识符$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Input
              placeholder={t('$支持英文和数字及-（）/ . #$')}
              maxLength={64}
              onBlur={(e) => onValidatorCodeChange(e, 'code')}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
export default DynamicParameter
