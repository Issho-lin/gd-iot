/*
 * @Author: liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-26 17:55:53
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { DatePicker } from 'antd'
import { Form } from 'antd'
import type { RangePickerProps } from 'antd/es/date-picker'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish: (value: any) => void
  originExpireDate: string
  id?: number
}
const RenewalModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  originExpireDate,
  id,
}) => {
  const { t } = useTranslation('license')
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    return current && current < dayjs(originExpireDate).endOf('day')
  }
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      width={700}
      title={t('$续期授权$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form
        form={form}
        onFinish={(values) => {
          onFinish({
            expireDate: values.expireDate?.endOf('day')?.set('millisecond', 0)?.valueOf(),
            id,
          })
        }}
        layout="vertical"
      >
        <Form.Item
          name="expireDate"
          label={t('$有效截止日期$')}
          rules={[
            {
              required: true,
              message: t('$请选择有效截止日期$'),
            },
          ]}
        >
          <DatePicker
            style={{
              width: '100%',
            }}
            clearIcon={false}
            disabledDate={disabledDate}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default RenewalModal
