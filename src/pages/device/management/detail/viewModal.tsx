/*
 * @Author: liuyue
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-15 14:56:56
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import { useMemo } from 'react'
import { Input } from 'antd'
import styles from './shadow.module.less'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  data?: any
}
const ViewModal: React.FC<IP> = ({ visible, onCancel, data }) => {
  const { t } = useTranslation('device')
  const jsonData = useMemo(() => {
    if (!visible) {
      return ''
    }
    return JSON.stringify(data)
  }, [data, visible])
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={760}
      title={t('$查看原始数据报文$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        <Button className="ant-btn ant-btn-primary" onClick={onCancel}>
          {t('$关闭$')}
        </Button>
      }
    >
      <div className={styles.shadow}>
        <Input.TextArea value={jsonData} readOnly />
      </div>
    </Modal>
  )
}
export default ViewModal
