/*
 * @Author: linqibin
 * @Date: 2023-05-17 14:48:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-09 09:51:23
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Drawer, Tabs, Col, Form, Row } from 'antd'
import { Icon, Text } from '@components'
import { useEffect, useMemo, useState } from 'react'
import type { TabsProps, FormInstance } from 'antd'
import AlarmRules from './rules'
import { useTranslation } from 'react-i18next'
const BasicForm: React.FC<{
  form: FormInstance
}> = ({ form }) => {
  const { t } = useTranslation('engine')
  return (
    <Form
      form={form}
      style={{
        paddingLeft: 20,
      }}
    >
      <Row gutter={8}>
        <Col span={12}>
          <Form.Item label={t('$告警配置名称$')} name="configName">
            <Text />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label={t('$产品$')} name="productName">
            <Text />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={8}>
        <Col span={12}>
          <Form.Item label={t('$创建时间$')} name="createTime">
            <Text />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label={t('$说明$')} name="configDesc">
            <Text />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  )
}
interface IP {
  visible: boolean
  onClose?: () => void
  form: FormInstance
  id: number
  isEdit: boolean
}
const Detail: React.FC<IP> = ({ visible, onClose, form, id, isEdit }) => {
  const { t } = useTranslation('engine')
  const [activeKey, setActiveKey] = useState('1')
  const [productKey, setProductKey] = useState<string>()
  const [productName, setProductName] = useState<string>()
  const items = useMemo<TabsProps['items']>(() => {
    return [
      {
        key: '1',
        label: t('$告警配置基础信息$'),
        children: <BasicForm form={form} />,
      },
      {
        key: '2',
        label: t('$告警规则$'),
        children: (
          <AlarmRules
            alarmConfigId={id}
            visible={visible}
            productKey={productKey}
            productName={productName}
            isEdit={isEdit}
          />
        ),
      },
    ]
  }, [form, id, isEdit, productKey, productName, visible])
  useEffect(() => {
    if (!visible) {
      setActiveKey('1')
    } else {
      setProductKey(form.getFieldValue('productKey'))
      setProductName(form.getFieldValue('productName'))
    }
  }, [form, visible])
  return (
    <Drawer
      open={visible}
      onClose={onClose}
      width={'100%'}
      style={{
        padding: 40,
      }}
      title={
        <div
          onClick={onClose}
          style={{
            cursor: 'pointer',
          }}
        >
          <Icon name="back" size={20} />
          {t('$查看告警配置$')}
        </div>
      }
    >
      <h3
        style={{
          marginBottom: 30,
        }}
      >
        {form.getFieldValue('configName')}
      </h3>
      <Tabs items={items} activeKey={activeKey} onChange={setActiveKey} />
    </Drawer>
  )
}
export default Detail
