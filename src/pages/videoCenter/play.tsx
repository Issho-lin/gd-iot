/*
 * @Author: linqibin
 * @Date: 2022-04-12 11:36:02
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-11 10:39:19
 * @Description:
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import styles from './paly.module.less'
import { Icon } from '@components'
import cx from 'classnames'
import { InputNumber, Modal, Slider, Spin } from 'antd'
import { useEffect, useState } from 'react'
import { VideoApi } from '@api'
import { useTranslation } from 'react-i18next'
import useEasyplayer from '@/hooks/useEasyplayer'

type PropsType = {
  visible: boolean
  onCancel?: () => void
  videoUrl: string
  deviceId: any
  channelId: any
  hasAudio: boolean
}

const VideoPlay: React.FC<PropsType> = ({
  visible,
  onCancel,
  videoUrl,
  deviceId,
  channelId,
  hasAudio,
}) => {
  const { t } = useTranslation('videoCenter')

  const config = {
    useSIMD: false,
    hasAudio: hasAudio ?? true,
    showBandwidth: false,
    useWCS: false,
    useMSE: true,
  }

  const { player, startTalk, stopTalk, destroy } = useEasyplayer({
    id: 'videoPlay',
    url: videoUrl,
    autoplay: true,
    ...config,
  })
  const [isTalk, setIsTalk] = useState(false)
  const [mute, setMute] = useState(true)

  const [value, setValue] = useState(30)
  const [parameter, setParameter] = useState<any>(1)
  const [params, setParams] = useState({
    command: '',
    horizonSpeed: 30,
    verticalSpeed: 30,
    zoomSpeed: 30,
  })

  const onSliderChange = (v: number) => {
    setValue(v)
    setParams((p) => ({
      ...p,
      horizonSpeed: v,
      verticalSpeed: v,
      zoomSpeed: v,
    }))
  }

  const onGimbalChangeStart = async (v: string) => {
    setParams((p) => ({
      ...p,
      command: v,
    }))
    await VideoApi.handleControl({
      deviceId,
      channelId,
      ...params,
      command: v,
    })
  }

  const onGimbalChangeStop = async () => {
    await VideoApi.handleControl({
      deviceId,
      channelId,
      ...params,
      command: 'stop',
    })
  }

  const onCommonControl = (v: number) => {
    VideoApi.handleCommonControl({
      deviceId,
      channelId,
      parameter2: parameter,
      cmdCode: v,
      parameter1: 0,
      combindCode2: 0,
    })
  }

  const [talkLoading, setTalkLoading] = useState(false)

  const onTalk = async () => {
    if (!player || !deviceId) {
      return
    }
    if (isTalk) {
      setTalkLoading(true)
      await stopTalk(deviceId, channelId)
      setTalkLoading(false)
      if (!mute) {
        player.current?.mute()
        player.current?.setVolume(0)
        setMute(true)
      }
    } else {
      setTalkLoading(true)
      await startTalk(deviceId, channelId)
      setTalkLoading(false)
      if (mute) {
        player.current?.cancelMute()
        player.current?.setVolume(1)
        setMute(false)
      }
    }
    setTalkLoading(false)
    setIsTalk((pre) => !pre)
  }

  const onVolume = () => {
    if (!player) {
      return
    }
    if (mute) {
      player.current?.cancelMute()
      player.current?.setVolume(1)
    } else {
      player.current?.mute()
      player.current?.setVolume(0)
    }
    setMute((pre) => !pre)
  }

  useEffect(() => {
    if (visible) {
      setValue(30)
      setParameter(1)
      setParams({
        command: '',
        horizonSpeed: 30,
        verticalSpeed: 30,
        zoomSpeed: 30,
      })

      setIsTalk(false)
      setMute(true)
      setTalkLoading(false)
    }
  }, [visible])

  useEffect(() => {
    console.log(visible, isTalk)
    if (!visible && isTalk) {
      // 关闭语音
      stopTalk(deviceId, channelId)
      setTalkLoading(false)
      player.current?.mute()
      player.current?.setVolume(0)
      setMute(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelId, deviceId, isTalk, visible])

  return (
    <Modal
      open={visible}
      wrapClassName={'video-player-modal'}
      title={t('$视频播放$')}
      onCancel={() => {
        destroy()
        onCancel?.()
      }}
      footer={null}
      width={800}
      centered
    >
      <div
        className={styles.player_box}
        // ref={player}
        id="videoPlay"
        style={{
          height: '440px',
        }}
      />
      <div className={styles.videoPlay}>
        <div className={styles.control}>
          <div className={styles.top}>
            <div className={styles.gimbal}>
              <div
                className={cx(styles.gimbal_item, styles.top)}
                onMouseDown={() => onGimbalChangeStart('up')}
                onMouseUp={onGimbalChangeStop}
              >
                <Icon size={16} name={'gimbal_arrow'} color={'#579CF9'} />
              </div>
              <div
                className={cx(styles.gimbal_item, styles.left)}
                onMouseDown={() => onGimbalChangeStart('left')}
                onMouseUp={onGimbalChangeStop}
              >
                <Icon size={16} name={'gimbal_arrow'} color={'#579CF9'} />
              </div>
              <div
                className={cx(styles.gimbal_item, styles.bottom)}
                onMouseDown={() => onGimbalChangeStart('down')}
                onMouseUp={onGimbalChangeStop}
              >
                <Icon size={16} name={'gimbal_arrow'} color={'#579CF9'} />
              </div>
              <div
                className={cx(styles.gimbal_item, styles.right)}
                onMouseDown={() => onGimbalChangeStart('right')}
                onMouseUp={onGimbalChangeStop}
              >
                <Icon size={16} name={'gimbal_arrow'} color={'#579CF9'} />
              </div>
            </div>

            <div className={styles.zoom}>
              <div
                className={styles.item}
                onMouseDown={() => onGimbalChangeStart('zoomin')}
                onMouseUp={onGimbalChangeStop}
              >
                <Icon size={20} name={'amplification'} color={'#579CF9'} />
              </div>
              <div
                className={styles.item}
                onMouseDown={() => onGimbalChangeStart('zoomout')}
                onMouseUp={onGimbalChangeStop}
              >
                <Icon size={20} name={'narrow'} color={'#579CF9'} />
              </div>
            </div>
          </div>
          <div className={styles.slider}>
            <Slider defaultValue={30} onChange={onSliderChange} value={value} max={255} />
            <div className={styles.tip}>{value}</div>
          </div>
        </div>

        <div className={styles.right}>
          <div className={styles.set}>
            <div className={styles.name}>{t('$预置位编号$')}</div>
            <InputNumber
              min={1}
              max={255}
              size="small"
              value={parameter}
              onChange={(v) => setParameter(v)}
              style={{
                width: 120,
              }}
            />

            <div className={styles.setVal} onClick={() => onCommonControl(129)}>
              <Icon name="setVal" size={12} color="#333333" />
              {t('$设置$')}
            </div>
            <div className={styles.del} onClick={() => onCommonControl(131)}>
              <Icon name="del" size={12} color="#333333" />
              {t('$删除$')}
            </div>
            <div className={styles.invoke} onClick={() => onCommonControl(130)}>
              <Icon name="invoke" size={12} color="#FFFFFF" />
              {t('$调用$')}
            </div>
          </div>

          <div className={styles.video}>
            <div className={styles.talk} onClick={onTalk}>
              {talkLoading ? (
                <Spin size="small" />
              ) : (
                <Icon
                  name={!isTalk ? 'talk_close' : 'talk_open'}
                  size={12}
                  color="#333333"
                  disabled={!!talkLoading}
                />
              )}
              语音对讲
            </div>
            <div className={styles.volumn} onClick={onVolume}>
              <Icon
                name={mute ? 'mute2' : 'volume2'}
                size={12}
                color="#333333"
                // disabled={isTalk}
              />
              音量
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}
export default VideoPlay
