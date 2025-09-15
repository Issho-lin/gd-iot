/*
 * @Author: liuyue
 * @Date: 2024-10-24 11:02:08
 * @LastEditors: liuyue
 * @LastEditTime: 2025-02-21 11:22:16
 * @Description:
 *
 * Copyright (c) 2024 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import React, { useEffect } from 'react'
import { Modal } from '@components'
import styles from './index.module.less'
import { useTranslation } from 'react-i18next'
import useEasyplayer from '@/hooks/useEasyplayer'
type PropsType = {
  visible: boolean
  onCancel?: () => void
  videoUrl: string
  title?: string
  children?: React.ReactNode
  style?: any
  hasAudio?: boolean
  id: string
}

const Video: React.FC<PropsType> = ({
  visible,
  onCancel,
  videoUrl,
  title,
  children,
  style,
  hasAudio,
  id,
}) => {
  const { t } = useTranslation('videoCenter')
  const config = {
    useSIMD: false,
    hasAudio: hasAudio ?? true,
    showBandwidth: false,
    useWCS: false,
    useMSE: true,
  }

  const { player, destroy } = useEasyplayer({
    id,
    url: videoUrl,
    autoplay: true,
    ...config,
  })

  useEffect(() => {
    if (visible && videoUrl) {
      player.current?.play()
    }
  }, [visible, videoUrl, player])
  return (
    <Modal
      open={visible}
      wrapClassName={'video-player-modal'}
      title={title || t('$视频播放$')}
      onCancel={() => {
        destroy()
        onCancel?.()
      }}
      footer={null}
      width={800}
      centered
    >
      <div className={styles.player_box} ref={player} style={style} />
      {children}
    </Modal>
  )
}
export default Video
