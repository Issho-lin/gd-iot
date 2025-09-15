/*
 * @Author: linqibin
 * @Date: 2022-04-15 10:48:39
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-19 18:01:55
 * @Description:
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import { useCallback, useRef, useState } from 'react'
import useAliplayer from '@/hooks/useAliplayer'
import { Icon } from '@/components'
import cx from 'classnames'
import { withFullScreen } from '@/hoc'
import styles from './player.module.less'
import Volume from './volume'
import { useTranslation } from 'react-i18next'
type PropsType = {
  src: string
  onFull?: (isFull: boolean) => void
}
const id = 'device-real-video-player'
const FullScreen = withFullScreen(<Icon name="full-video" color="#FFFFFF" size={18} />)
export function useVideoFull(onFull?: (isFull: boolean) => void) {
  const [isFull, setIsFull] = useState(false)
  // 全屏
  const onClickFull = useCallback(
    (full: boolean | ((prevState: boolean) => boolean)) => {
      // 系统全屏，但视频尚未全屏
      if (full && !isFull) {
        setIsFull(full)
        onFull?.(full)
        return true
      } else {
        // 系统与视频都未全屏或系统与视频都已全屏
        setIsFull(!full)
        onFull?.(!full)
        return false
      }
    },
    [isFull, onFull],
  )
  const onCheckFull = useCallback(
    (full: boolean | ((prevState: boolean) => boolean)) => {
      // console.log(full)
      // 通过系统按键退出全屏
      if (!full) {
        setIsFull(full)
        onFull?.(full)
      }
    },
    [onFull],
  )
  return {
    isFull,
    onClickFull,
    onCheckFull,
  }
}
const VideoPlayer: React.FC<PropsType> = ({ src, onFull }) => {
  const { t } = useTranslation('device')
  const { player } = useAliplayer({
    id,
    source: src,
    // width: '940px',
    // height: '550px',
    autoplay: true,
    isLive: true,
  })
  const { isFull, onCheckFull, onClickFull } = useVideoFull(onFull)
  const fullRef = useRef<any>()

  // 声音
  const onVolume = useCallback(
    (volume: any) => {
      player.current?.setVolume(volume)
    },
    [player],
  )
  // 双击
  const onDoubleClick = useCallback(() => {
    fullRef.current?.handleClick()
  }, [])
  return (
    <div
      className={cx(styles['video-container'], {
        [styles['full-screen']]: isFull,
      })}
    >
      <div id={id} className={styles.video} onDoubleClick={onDoubleClick} />
      <div className={styles.controls}>
        <div className={styles.icon} title={t('$音量$')}>
          <Volume size={18} onVolume={onVolume} />
        </div>
        <div className={styles.icon} title={t('$全屏$')}>
          <FullScreen ref={fullRef} onClick={onClickFull} onCheck={onCheckFull} />
        </div>
      </div>
    </div>
  )
}
export default VideoPlayer
