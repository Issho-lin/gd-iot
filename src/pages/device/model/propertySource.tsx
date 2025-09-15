/*
 * @Author: linqibin
 * @Date: 2025-03-12 16:01:22
 * @LastEditors: linqibin
 * @LastEditTime: 2025-04-28 17:19:50
 * @Description:
 *
 * Copyright (c) 2025 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import type { FormInstance } from 'antd'
import { Form, InputNumber, Select, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import {
  AGGREGATE_FUNCTION_LIST,
  PROPERTY_SOURCE,
  PROPERTY_SOURCE_LIST,
  WINDOW_TYPE,
  WINDOW_TYPE_LIST,
} from './const'
import { Button, Icon, Modal } from '@components'
import { useEffect, useMemo, useState } from 'react'
import Rule from './rule'
import { useElement } from '@hooks'

interface IProps {
  form: FormInstance
  productKey: string | null
  form2: FormInstance
  isView?: boolean
  curidentifier?: string
}

interface EditRuleFormItemProps {
  onClick: () => void
  value?: string
  text?: string
}

const EditRuleFormItem: React.FC<EditRuleFormItemProps> = ({ onClick, value, text }) => {
  return (
    <Space>
      <Button type="primary" onClick={onClick} disabled={false}>
        {text}
      </Button>
      {value && <Icon name="ok1" color="#50d90d" />}
    </Space>
  )
}

const PropertySource: React.FC<IProps> = ({ form, productKey, form2, isView, curidentifier }) => {
  const { t } = useTranslation('device')
  const propertySource = Form.useWatch('propertySource', form)
  const [open, setOpen] = useState(false)

  const windowType = Form.useWatch('windowType', form2)

  const unit = useMemo(() => {
    return windowType === WINDOW_TYPE.TIME
      ? t('$秒$')
      : windowType === WINDOW_TYPE.FREQUENCY
      ? t('$次$')
      : ''
  }, [t, windowType])

  const [showRule, setShowRule] = useState(false)

  const { mutate: getThingElement, propertyList } = useElement(['thingElement'])

  useEffect(() => {
    if (productKey && open) {
      getThingElement({ productKey })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productKey, open])

  useEffect(() => {
    console.log(propertyList)
  }, [propertyList])

  const propertyOptions = useMemo(() => {
    return [
      { label: '任意属性', value: '' },
      ...propertyList?.filter((item) => item.value !== curidentifier),
    ]
  }, [curidentifier, propertyList])

  const onFinish = (values: any) => {
    console.log(values)
    form.setFieldValue('ruleConfig', values)
    setOpen(false)
  }

  const [defaultScript, setDefaultScript] = useState('')

  useEffect(() => {
    if (open) {
      const ruleConfig = form.getFieldValue('ruleConfig')
      if (ruleConfig) {
        form2.setFieldsValue(ruleConfig)
        setDefaultScript(ruleConfig.ruleScript)
      }
    } else {
      console.log('关闭')
      form2.resetFields()
      setDefaultScript('')
    }
  }, [form, form2, open])

  return (
    <>
      <Form.Item
        label={t('$属性来源$')}
        name="propertySource"
        rules={[{ required: true }]}
        initialValue={PROPERTY_SOURCE.DEVICE}
      >
        <Select
          options={PROPERTY_SOURCE_LIST}
          placeholder={t('$请选择属性来源$')}
          allowClear={false}
        />
      </Form.Item>
      {propertySource === PROPERTY_SOURCE.RULE && (
        <Form.Item name="ruleConfig">
          <EditRuleFormItem text={t('$配置规则$')} onClick={() => setOpen(true)} />
        </Form.Item>
      )}
      <Modal
        open={open}
        title={t('$配置规则$')}
        onCancel={() => setOpen(false)}
        onOk={() => form2.submit()}
        cancelButtonProps={{ disabled: false }}
      >
        <Form layout="vertical" form={form2} onFinish={onFinish}>
          <Form.Item label={t('$触发属性$')} name="triggerType" initialValue="">
            <Select options={propertyOptions} placeholder={t('$请选择属性$')} allowClear={false} />
          </Form.Item>
          <Form.Item label={t('$计算规则$')} name="ruleScript">
            <EditRuleFormItem text={t('$编辑规则$')} onClick={() => setShowRule(true)} />
          </Form.Item>
          <Form.Item label={t('$窗口$')} name="windowType" initialValue={WINDOW_TYPE.NONE}>
            <Select options={WINDOW_TYPE_LIST} />
          </Form.Item>
          {(windowType === WINDOW_TYPE.TIME || windowType === WINDOW_TYPE.FREQUENCY) && (
            <>
              <Form.Item label={t('$聚合函数$')} name="aggregationFunction">
                <Select options={AGGREGATE_FUNCTION_LIST} />
              </Form.Item>
              <Form.Item label={`${t('$窗口长度$')}(${unit})`} name="windowLength">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
      <Rule
        open={showRule}
        isView={isView}
        onCancel={() => setShowRule(false)}
        propertyList={propertyList}
        defaultScript={defaultScript}
        curidentifier={curidentifier}
        onSave={(script: string) => {
          setDefaultScript(script)
          form2.setFieldValue('ruleScript', script)
          setShowRule(false)
        }}
      />
    </>
  )
}

export default PropertySource
