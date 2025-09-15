/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-04 16:57:47
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Select } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import { TagTypeOpt } from '@/constans/tag'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
}
const AddModal: React.FC<IP> = ({ visible, onCancel, form, onFinish, confirmLoading, id }) => {
  const { t } = useTranslation('device')
  const [tagType, setTagType] = useState<string>('')
  useEffect(() => {
    if (visible && id) {
      setTagType(form.getFieldValue('tagType'))
    }
  }, [form, id, visible])
  const onFormFinish = (value: any) => {
    onFinish?.({
      ...value,
      id,
      tagType: id ? null : value.tagType,
    })
  }
  const onValidatorChange = useCallback(
    (e: any, key: string) => {
      //截取出中文、英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={700}
      title={!!id ? t('$编辑标签$') : t('$新增标签$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
        <Form.Item
          name="tagName"
          label={t('$标签名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入标签名称(仅支持中英文和数字)$')}
            maxLength={30}
            onBlur={(e) => onValidatorChange(e, 'tagName')}
            showCount
          />
        </Form.Item>

        <Form.Item
          name="tagType"
          label={t('$标签类型$')}
          rules={[
            {
              required: true,
              message: t('$请选择标签类型$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择标签类型$')}
            options={TagTypeOpt}
            disabled={!!id}
            value={tagType}
            onChange={(value) => {
              setTagType(value)
            }}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        <Form.Item name="tagDesc" label={t('$说明$')}>
          <Input.TextArea placeholder={t('$请输入标签说明$')} rows={4} maxLength={100} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddModal
