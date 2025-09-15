/*
 * @Author: liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:27:52
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Select } from 'antd'
import { subTypeOptions } from './const'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { DeviceApi } from '@/api/device'
import { typeOptions } from './config/const'
import ModelSelect from '@/components/select/model'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  ids?: any
  isView?: boolean
  records?: any
  appOptions?: any[]
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  ids,
  isView,
  records,
  appOptions,
}) => {
  const { t } = useTranslation('engine')
  const [productKeys, setProductKeys] = useState<string[]>([])
  useEffect(() => {
    if (visible) {
      setProductKeys(form.getFieldValue('productKeys'))
    }
  }, [form, ids, isView, visible])

  // 获取产品
  const { data: productList } = useQuery(['productList', ids, visible, isView], async () => {
    if (!visible) return []
    const res = await DeviceApi.getProductPage({
      productStatus: isView || !!ids ? undefined : 'PUB',
    })
    const data =
      res.data?.map((item: any) => ({
        label: item.productName,
        value: item.productKey,
      })) || []
    if (data?.length > 0) {
      return [
        {
          label: t('$全部$'),
          value: '-1',
        },
      ].concat(data)
    }
    return data
  })
  useEffect(() => {
    //新增时
    if (visible && !ids) {
      form.setFieldsValue({
        subType: ['Data', 'Status', 'Lifecycle', 'Alarm'],
        pubProtocol: 'AMQP',
      })
    }
  }, [form, ids, isView, visible])
  useEffect(() => {
    if (records && ids && appOptions) {
      const record = records.filter((item: any) => item.ids?.toString() === ids?.toString())[0]
      const applist = appOptions?.map((item: any) => item.value) //未冻结的应用
      const apps = record?.appKey?.split(',')?.filter((item: any) => applist.includes?.(item))
      form.setFieldsValue({
        ...record,
        apps: apps,
        subType: record?.subType?.split(','),
        productKeys: record?.productKey?.split(','),
      })
    }
  }, [appOptions, form, ids, records])
  const onFormFinish = (value: any) => {
    let productKeysAry = value?.productKeys
    if (value?.productKeys?.includes('-1')) {
      //全部
      productKeysAry = productList
        ?.map((item) => {
          return item.value
        })
        ?.filter((j) => j !== '-1')
    }
    onFinish?.({
      ...value,
      apps: value.apps?.map((item: any) => {
        return {
          appKey: item,
          appName: appOptions.find((app: any) => app.value === item)?.label,
        }
      }),
      subType: value.subType?.join(','),
      ids: ids || undefined,
      productKeys: productKeysAry,
    })
  }
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={700}
      title={isView ? t('$查看订阅$') : !!ids ? t('$编辑订阅$') : t('$新增订阅$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        isView ? (
          <Button key="back" onClick={onCancel}>
            {t('$关闭$')}
          </Button>
        ) : (
          <div>
            <Button className="ant-btn" onClick={onCancel}>
              {t('$取消$')}
            </Button>
            <Button
              className="ant-btn ant-btn-primary"
              onClick={() => form.submit()}
              loading={confirmLoading}
            >
              {t('$确定$')}
            </Button>
          </div>
        )
      }
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical" disabled={isView}>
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
          <ModelSelect
            disabled={!!ids || isView}
            mode="multiple"
            value={productKeys}
            onChange={(v: string[]) => {
              console.log(v)
              setProductKeys(v)
            }}
          />
        </Form.Item>

        <Form.Item
          name="pubProtocol"
          label={t('$订阅类型$')}
          rules={[
            {
              required: false,
              message: t('$请选择订阅类型$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择订阅类型$')}
            options={typeOptions}
            defaultValue={'AMQP'}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="apps"
          label={t('$订阅第三方应用$')}
          rules={[
            {
              required: true,
              message: t('$请选择第三方应用$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择第三方应用(可多选)$')}
            options={appOptions}
            mode="multiple"
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="subType"
          label={t('$推送消息类型$')}
          rules={[
            {
              required: true,
              message: t('$请选择推送消息类型$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择推送消息类型(可多选)$')}
            options={subTypeOptions}
            mode="multiple"
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddModal
