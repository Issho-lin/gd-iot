/*
 * @Author: liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-16 16:46:06
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Radio, Select, Space } from 'antd'
import { useEffect, useState } from 'react'
import { topicConfigOp } from './const'
import { useTranslation } from 'react-i18next'
const RadioGroup = Radio.Group
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
  isView?: boolean
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  id,
  isView,
}) => {
  const { t } = useTranslation('device')
  const [topicConfig, setTopicConfig] = useState()
  const [productFunction, setProductFunction] = useState()
  useEffect(() => {
    if (!visible) {
      setTopicConfig(undefined)
      setProductFunction(undefined)
      form.resetFields()
    }
  }, [visible, form])
  useEffect(() => {
    if (visible && id) {
      setTopicConfig(form.getFieldValue('topicConfig'))
      setProductFunction(form.getFieldValue('productFunction'))
    }
  }, [visible, id, form])
  const onFormFinish = (value: any) => {
    onFinish?.({
      ...value,
      id: id || undefined,
    })
  }
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={700}
      title={isView ? t('$查看$') : !!id ? t('$编辑$') : t('$新增$') + 'topic'}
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
            <Button className="ant-btn ant-btn-primary" onClick={onCancel}>
              {t('$取消$')}
            </Button>
            <Button className="ant-btn ant-btn-primary" onClick={() => form.submit()}>
              {t('$确定$')}
            </Button>
          </div>
        )
      }
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical" disabled={isView}>
        <Form.Item
          name="topic"
          label="topic"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入topic$')} maxLength={32} showCount />
        </Form.Item>

        <Form.Item
          name="topicMethod"
          label={t('$主题方式$')}
          rules={[
            {
              required: true,
              message: t('$请选择主题方式$'),
            },
          ]}
        >
          <RadioGroup name="topicType">
            <Space>
              <Radio value={'subscribe'}>{t('$订阅主题$')}</Radio>
              <Radio value={'publish'}>{t('$发布主题$')}</Radio>
            </Space>
          </RadioGroup>
        </Form.Item>

        <Form.Item
          name="topicConfig"
          label={t('$主题配置$')}
          rules={[
            {
              required: true,
              message: t('$请选择主题配置$'),
            },
          ]}
        >
          <Select
            options={topicConfigOp}
            placeholder={t('$请选择主题配置$')}
            allowClear
            showSearch
            optionFilterProp="label"
            value={topicConfig}
            onChange={(v) => {
              setTopicConfig(v)
            }}
          />
        </Form.Item>

        {topicConfig === 'plugin' && (
          <>
            <Form.Item
              name="topicType"
              label={t('$topic类型$')}
              rules={[
                {
                  required: true,
                  message: t('$请选择topic类型$'),
                },
              ]}
            >
              <RadioGroup name="topicType">
                <Space>
                  <Radio value={'ONE'}>ONE</Radio>
                  <Radio value={'MULTI'}>MULTI</Radio>
                </Space>
              </RadioGroup>
            </Form.Item>
            <Form.Item
              name="productFunction"
              label={t('$产品功能$')}
              rules={[
                {
                  required: true,
                  message: t('$请选择产品功能$'),
                },
              ]}
            >
              <RadioGroup
                name="productFunction"
                value={productFunction}
                onChange={(e) => {
                  setProductFunction(e?.target?.value)
                  if (e?.target?.value === 'param') {
                    form.setFieldValue('identify', 'all')
                  }
                }}
              >
                <Space>
                  <Radio value={'event'}>event</Radio>
                  <Radio value={'param'}>param</Radio>
                  <Radio value={'service'}>service</Radio>
                </Space>
              </RadioGroup>
            </Form.Item>
            <Form.Item
              name="identify"
              label={t('$事件，服务标识符$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input
                placeholder={t('$请输入事件，服务标识符$')}
                maxLength={32}
                showCount
                disabled={productFunction === 'param'}
              />
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  )
}
export default AddModal
