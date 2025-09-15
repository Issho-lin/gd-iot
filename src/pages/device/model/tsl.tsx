/*
 * @Author: liuyue
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: liuyue
 * @LastEditTime: 2023-07-13 16:03:20
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import { useMemo } from 'react'
import styles from './tsl.module.less'
import { useQuery } from '@tanstack/react-query'
import { ModelApi } from '@/api/device'
import { Input } from 'antd'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  id?: any
  TslData?: any
  isHistory?: boolean
  productStatus?: any
  exportModel?: () => void
}
const TslModal: React.FC<IP> = ({
  visible,
  onCancel,
  TslData,
  id,
  isHistory = false,
  productStatus,
  exportModel,
}) => {
  const { t } = useTranslation('device')
  // 获取版本数据
  const { data: VersinData } = useQuery(['versionData', id], async () => {
    if (!id) {
      return []
    }
    const res: any = await ModelApi.getThingVersionDetail({
      id: id,
    })
    return res.data || ''
  })
  const jsonData = useMemo(() => {
    if (!visible) {
      return ''
    }
    if (!history) {
      return JSON.stringify(VersinData, null, 4)
    } else {
      return JSON.stringify(TslData, null, 4)
    }
  }, [TslData, VersinData, visible])
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={760}
      title={t('$查看物模型$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        <div>
          {!isHistory && productStatus === 'PUB' && (
            <Button className="ant-btn ant-btn-primary" onClick={exportModel}>
              {t('$导出$')}
            </Button>
          )}
          <Button className="ant-btn ant-btn-primary" onClick={onCancel}>
            {t('$关闭$')}
          </Button>
        </div>
      }
    >
      <div className={styles.tsl}>
        {!isHistory && (
          <div className={styles.tip}>
            {t(
              '$物模型是对设备在云端的功能描述，包括设备的属性、服务和事件。物联网平台通过定义一种物的描述语言来描述物模型，称之为\n            TSL（即 Thing Specification Language），采用 JSON 格式，您可以根据 TSL\n            组装上报设备的数据。您可以导出完整物模型，用于云端应用开发.$',
            )}
          </div>
        )}
        {!isHistory && <div className={styles.title}>{t('$完整物模型$')}</div>}
        <Input.TextArea value={jsonData} readOnly />
      </div>
    </Modal>
  )
}
export default TslModal
