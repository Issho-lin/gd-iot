/*
 * @Author: liuyue
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-22 14:11:08
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import { useCallback, useEffect, useState } from 'react'
import styles from './batchDelete.module.less'
import { useMutation } from '@tanstack/react-query'
import { DeviceApi } from '@/api/device'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel: () => void
  selectedRowKeys?: any
  selectedRows?: any
  onOk: () => void
}
const BatchDelete: React.FC<IP> = ({ visible, onCancel, selectedRows, selectedRowKeys, onOk }) => {
  const { t } = useTranslation('device')
  const [isOk, setIsOk] = useState(false)
  const [failedRows, setFailedRows] = useState<any>([])

  // 批量删除设备
  const { mutate: onBatchDelete } = useMutation(
    ['batchDeleteDevicePage'],
    async (param: string[]) => {
      const res: any = await DeviceApi.batchDeleteDevice(param)
      return {
        code: res.code,
        data: res.data,
      }
    },
    {
      onSuccess: ({ code, data }) => {
        if (code !== 200) {
          return
        }
        if (data.length === 0) {
          onOk()
        } else {
          setIsOk(true)
          const ary = data?.map((item: any) => {
            return {
              deviceName: selectedRows.filter((items: any) => items.did === item.key)?.[0]
                ?.deviceName,
              tip: item.value,
            }
          })
          setFailedRows(ary)
        }
      },
    },
  )
  const onCheckDelete = useCallback(() => {
    onBatchDelete(selectedRowKeys)
  }, [onBatchDelete, selectedRowKeys])
  const onModalCancel = useCallback(() => {
    if (isOk) {
      onOk()
    }
    onCancel()
  }, [isOk, onCancel, onOk])
  useEffect(() => {
    if (!visible) {
      setIsOk(false)
    }
  }, [visible])
  return (
    <Modal
      open={visible}
      onCancel={onModalCancel}
      width={760}
      title={t('$批量删除设备$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        isOk ? (
          <Button key="back" onClick={onModalCancel}>
            {t('$关闭$')}
          </Button>
        ) : (
          <div>
            <Button className="ant-btn ant-btn-primary" onClick={onModalCancel}>
              {t('$取消$')}
            </Button>
            <Button className="ant-btn ant-btn-primary" onClick={onCheckDelete}>
              {t('$确定$')}
            </Button>
          </div>
        )
      }
    >
      <div className={styles.delete}>
        {isOk && (
          <div className={styles.result}>
            {t('$成功删除$')}
            {selectedRows?.length - failedRows?.length}
            {t('$个设备，失败$')}
            {failedRows?.length}
            {t('$个设备$')}
          </div>
        )}
        <div className={styles.tip}>
          {!isOk && <div className={styles.tip}>{t('$提示：确认删除以下设备吗？$')}</div>}
          {isOk && <div className={styles.tip}>{t('$提示：以下设备删除失败$')}</div>}
        </div>

        <div className={styles.content}>
          {!isOk &&
            selectedRows.map((item: any) => {
              return (
                <div className={styles.item} key={item.did}>
                  {item.deviceName}
                </div>
              )
            })}
          {isOk &&
            failedRows.map((item: any) => {
              return (
                <div className={styles.item} key={item.did}>
                  {item.deviceName}
                  <span> ( {item.tip} )</span>
                </div>
              )
            })}
        </div>
      </div>
    </Modal>
  )
}
export default BatchDelete
