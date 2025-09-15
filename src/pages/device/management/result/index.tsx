/*
 * @Author: liuyue
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-22 14:11:08
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from 'antd'
import styles from './index.module.less'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  result: any
  onModalCancel: () => void
}
const Result: React.FC<IP> = ({ result, visible, onModalCancel }) => {
  const { t } = useTranslation('device')
  return (
    <Modal
      open={visible}
      onCancel={onModalCancel}
      width={760}
      title={t('$边端处理结果$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        <Button key="back" onClick={onModalCancel}>
          {t('$关闭$')}
        </Button>
      }
    >
      <div className={styles.synchro}>
        <div className={styles.result}>
          {t('$成功同步$')}
          {result?.successCount}
          {t('$个设备 ，失败$')}
          {result?.failedCount}
          {t('$个设备$')}
        </div>

        <div className={styles.tip}>{t('$同步结果如下$')}</div>

        <div className={styles.content}>
          {result?.failed?.length > 0 && (
            <div className={styles.failed}>
              <div className={styles.subTitle}>{t('$失败 :$')}</div>
              <div>
                {result?.failed?.map((item: any) => {
                  return (
                    <div className={styles.item} key={item.deviceNumber}>
                      {item.deviceName}
                      <span> ( {item.desc} )</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {result?.success?.length > 0 && (
            <div className={styles.success}>
              <div className={styles.subTitle}>{t('$成功 :$')}</div>
              <div>
                {result?.success?.map((item: any) => {
                  return (
                    <div className={styles.item} key={item.deviceNumber}>
                      {item.deviceName}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
export default Result
