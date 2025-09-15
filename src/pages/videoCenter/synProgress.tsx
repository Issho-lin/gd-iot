/*
 * @Author: liuyue
 * @Date: 2024-09-29 14:21:08
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-08 17:20:49
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { VideoApi } from '@api'
import { Modal } from '@components'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Progress } from 'antd'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel: () => void
  id?: any
}
const SynModal: React.FC<IP> = ({ visible, onCancel, id }) => {
  const { t } = useTranslation('videoCenter')
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null)
  const queryClient = useQueryClient()
  const { data: synProgress } = useQuery(['synProgress', visible, id], async () => {
    if (!visible || !id) {
      return {
        percent: 0,
        syncIng: true,
      }
    }
    const res: any = await VideoApi.getSyncStatus({
      deviceId: id,
    })

    if (!res?.data?.syncIng && timer) {
      //已完成
      clearInterval(timer)
    }
    return {
      percent: res?.data?.total === 0 ? 0 : (res?.data?.current / res?.data?.total) * 100,
      syncIng: res?.data?.syncIng,
      errorMsg: res?.data?.errorMsg,
    }
  })
  useEffect(() => {
    if (visible) {
      const interval = setInterval(() => {
        queryClient.fetchQuery(['synProgress', visible, id])
      }, 6000)
      setTimer(interval)
      return () => clearInterval(interval) // 清理定时器
    }
  }, [visible, id, queryClient])

  useEffect(() => {
    if (synProgress?.percent === 100) {
      if (timer) clearInterval(timer)
      setTimeout(() => {
        onCancel()
      }, 6000)
    }
  }, [onCancel, timer, synProgress?.percent])
  return (
    <Modal open={visible} onCancel={onCancel} width={300} title={t('$同步进度$')} footer={null}>
      <div
        style={{
          textAlign: 'center',
          margin: 'auto',
        }}
      >
        <Progress type="circle" percent={Number((synProgress?.percent || 0).toFixed(0))} />
        <div
          style={{
            marginTop: 16,
          }}
        >
          {!!synProgress?.errorMsg
            ? synProgress?.errorMsg
            : synProgress?.syncIng
            ? t('$同步中$')
            : t('$已完成$')}
        </div>
      </div>
    </Modal>
  )
}
export default SynModal
