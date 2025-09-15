/*
 * @Author: linqibin
 * @Date: 2023-05-08 15:56:08
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-08 16:33:42
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import { Form, Input } from 'antd'
import type { FormInstance } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
}
const Detail: React.FC<IP> = ({ visible, onCancel, form }) => {
  const { t } = useTranslation('setting')
  return (
    <Modal open={visible} onCancel={onCancel} title={t('$详情$')}>
      <Form
        form={form}
        labelCol={{
          span: 4,
        }}
        wrapperCol={{
          span: 18,
        }}
      >
        <Form.Item name="request" label="request">
          <Input.TextArea rows={8} readOnly />
        </Form.Item>
        <Form.Item name="response" label="response">
          <Input.TextArea rows={8} readOnly />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default Detail
