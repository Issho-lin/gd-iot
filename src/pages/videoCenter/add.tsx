/*
 * @Author: liuyue
 * @Date: 2023-08-08 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-29 11:05:08
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { Checkbox, Form, Input } from 'antd'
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
  const { t } = useTranslation('videoCenter')
  const onFormFinish = (value: any) => {
    onFinish?.({
      name: value.name,
      deviceId: id,
    })
  }
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={700}
      title={!!id ? t('$编辑设备$') : t('$新增设备$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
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
          label={t('$设备名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input placeholder={t('$请输入设备名称$')} maxLength={32} showCount />
        </Form.Item>

        <Form.Item name="password" label={t('$密码$')}>
          <Input placeholder={t('$请输入密码$')} disabled />
        </Form.Item>

        <Form.Item name="sdpIp" label={t('$收流IP$')}>
          <Input placeholder={t('$收流IP$')} disabled />
        </Form.Item>

        <Form.Item name="mediaServerId" label={t('$流媒体ID$')}>
          <Input placeholder={t('$请输入流媒体ID$')} disabled />
        </Form.Item>

        <Form.Item name="charset" label={t('$字符集$')}>
          <Input placeholder={t('$请输入字符集$')} disabled />
        </Form.Item>

        <Form.Item name="audioChannelForReceive" label={t('$语音发送通道$')}>
          <Input placeholder={t('$请输入语音发送通道$')} disabled />
        </Form.Item>

        <Form.Item name="geoCoordSys" label={t('$地理坐标系$')}>
          <Input placeholder={t('$请输入地理坐标系$')} disabled />
        </Form.Item>

        <Form.Item name="subscribeCycleForCatalog" label={t('$目录订阅$')}>
          <Input placeholder={t('$请输入目录订阅$')} disabled />
        </Form.Item>

        <Form.Item name="subscribeCycleForMobilePosition" label={t('$移动位置订阅$')}>
          <Input placeholder={t('$请输入移动位置订阅$')} disabled />
        </Form.Item>

        <Form.Item name="etx" label={t('$其他选项$')}>
          <Checkbox.Group name="radiogroup" disabled>
            <Checkbox value={'ssrcCheck'}>{t('$SSRC校验$')}</Checkbox>
            <Checkbox value={'asMessageChannel'}>{t('$作为消息通道$')}</Checkbox>
            <Checkbox value={'broadcastPushAfterAck'}>{t('$收到ACK后发流$')}</Checkbox>
          </Checkbox.Group>
        </Form.Item>
      </Form>
    </Modal>
  )
}
export default AddModal
