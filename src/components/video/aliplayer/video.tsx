/*
 * @Author: linqibin
 * @Date: 2022-04-12 11:36:02
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-20 09:05:44
 * @Description:
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import { Modal } from '@/components'
import { useState } from 'react'
import VideoPlayer from './player'
import cx from 'classnames'
import styles from './video.module.less'

type PropsType = {
  visible: boolean
  onCancel?: () => void
  videoUrl: string
  title?: string
  time?: string
}

const Video: React.FC<PropsType> = ({ visible, onCancel, videoUrl, title, time }) => {
  const [isFull, setIsFull] = useState(false)
  return (
    <Modal
      open={visible}
      wrapClassName={cx('security-video-player-modal', { ['full-video-modal']: isFull })}
      title={
        <div className={styles.title}>
          <span className={styles['device-name']}>{title}</span>
          <span className={styles.time}>{time}</span>
        </div>
      }
      onCancel={onCancel}
      footer={null}
      width={800}
      centered
    >
      <VideoPlayer src={videoUrl} onFull={setIsFull} />
    </Modal>
  )
}
export default Video
