/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-10 10:34:36
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal, TdWithCopy } from '@components'
import { Col, Row } from 'antd'
import { basicInfo } from './const'
import styles from './index.module.less'
import dayjs from 'dayjs'
import { AlarmDeviceStatusMap, AlarmLevelMap, AlarmPushStatusMap } from '@/constans/alarm'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  id?: any
  data: any
}
const DetailModal: React.FC<IP> = ({ visible, onCancel, id, data }) => {
  const { t } = useTranslation('monitoring')
  const { i18n } = useTranslation()
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={800}
      title={t('$告警详情$')}
      bodyStyle={{
        padding: '40px 60px',
      }}
      footer={[
        <Button key="back" onClick={onCancel}>
          {t('$关闭$')}
        </Button>,
      ]}
    >
      <Row>
        {basicInfo.map((item: any) => {
          return (
            <Col span={item.value === 'alarmContent' ? 24 : 12} key={item.value}>
              <div className={styles.item}>
                <div
                  className={styles.label}
                  style={{ minWidth: i18n.language === 'zh_CN' ? '90px' : '140px' }}
                >
                  {item.label}:
                </div>
                <div className={styles.value}>
                  {['alarmTime', 'recoveryTime'].includes(item.value) ? (
                    <TdWithCopy padding={0}>
                      {data?.[item.value]
                        ? dayjs(data?.[item.value]).format('YYYY-MM-DD HH:mm:ss')
                        : '--'}
                    </TdWithCopy>
                  ) : item.value === 'alarmLevel' ? (
                    <TdWithCopy padding={0}>
                      {AlarmLevelMap.get(data?.[item.value]) ?? '--'}
                    </TdWithCopy>
                  ) : item.value === 'alarmStatus' ? (
                    <TdWithCopy padding={0}>
                      {AlarmDeviceStatusMap.get(data?.[item.value]) ?? '--'}
                    </TdWithCopy>
                  ) : item.value === 'alarmPushStatus' ? (
                    <TdWithCopy padding={0}>
                      {AlarmPushStatusMap.get(data?.[item.value]) ?? '--'}
                    </TdWithCopy>
                  ) : item.value === 'projectCode' ? (
                    <TdWithCopy padding={0}>
                      {data?.[item.value]
                        ? data?.[item.value]?.[0] === 'X'
                          ? t('$自建系统$')
                          : t('$智慧空间操作系统$')
                        : '--'}
                    </TdWithCopy>
                  ) : (
                    <TdWithCopy padding={0}>{data?.[item.value] || '--'}</TdWithCopy>
                  )}
                </div>
              </div>
            </Col>
          )
        })}
      </Row>
    </Modal>
  )
}
export default DetailModal
