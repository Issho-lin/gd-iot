/*
 * @Author: liuyue
 * @Date: 2023-08-08 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-08 11:44:18
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Select } from 'antd'
import { ptzTypeOption } from './const'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
  channelId?: any
}
const AddChannel: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  id,
  channelId,
}) => {
  const { t } = useTranslation('videoCenter')
  const onFormFinish = (value: any) => {
    onFinish?.({
      gbId: value.gbId,
      gbDeviceId: channelId,
      gbName: value.name,
      gbPtzType: value.ptzType,
      gbLongitude: value?.longitude?.split(',')?.[0] || 0,
      gbLatitude: value?.longitude?.split(',')?.[1] || 0,
    })
  }
  const newValidator = (_rules: any, value: any) => {
    // 匹配经度和纬度，包括负数和小数
    if (!value) {
      return Promise.resolve()
    }
    const regex = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/
    if (!regex.test(value)) {
      return Promise.reject(new Error(t('$请按经度,纬度得格式输入$')))
    }
    return Promise.resolve()
  }
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={700}
      title={!!id ? t('$编辑通道$') : t('$新增通道$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
        <Form.Item name="gbId" label={''} style={{ display: 'none' }}>
          <Input disabled />
        </Form.Item>

        <Form.Item
          name="channelId"
          label={t('$通道编号$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入设备编号$')} disabled />
        </Form.Item>

        <Form.Item
          name="deviceId"
          label={t('$设备编号$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入设备编号$')} disabled />
        </Form.Item>

        <Form.Item
          name="name"
          label={t('$通道名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入通道名称$')} maxLength={32} showCount />
        </Form.Item>

        <Form.Item
          name="longitude"
          label={t('$位置信息$')}
          rules={[
            {
              required: false,
              validator: newValidator,
            },
          ]}
        >
          <Input placeholder={t('$经度,纬度$')} maxLength={32} showCount />
        </Form.Item>

        <Form.Item
          name="ptzType"
          label={t('$云台类型$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select
            options={ptzTypeOption}
            placeholder={t('$请选择云台类型$')}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddChannel
