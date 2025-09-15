/*
 * @Author: liuyue
 * @Date: 2024-10-21 17:47:49
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-10 09:01:56
 * @Description:
 *
 * Copyright (c) 2024 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, DatePicker, Drawer, Spin, Tooltip } from 'antd'
import { Icon } from '@components'
import { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './index.module.less'
import dayjs from 'dayjs'
import { VideoApi } from '@api'
import { useMutation, useQuery } from '@tanstack/react-query'
import cx from 'classnames'
import TimeSlider from './slider'
import { useTranslation } from 'react-i18next'
import useEasyplayer from '@/hooks/useEasyplayer'

const VideoRecord: React.FC<{
  onCancel: () => void
  visible: boolean
  deviceId: any
  channelId: any
  hasAudio: boolean
}> = ({ onCancel, visible, deviceId, channelId, hasAudio }) => {
  const config = useMemo(() => {
    return {
      useSIMD: false,
      hasAudio: !!hasAudio,
      showBandwidth: false,
      useWCS: false,
      useMSE: true,
    }
  }, [hasAudio])

  const { t } = useTranslation('videoCenter')
  const [videoUrl, setVideoUrl] = useState<any>()

  const { player, init, destroy } = useEasyplayer({
    id: 'videoRecord',
    url: videoUrl,
    autoplay: true,
    ...config,
  })

  const [selDay, setSelDay] = useState<any>(dayjs()) // 选择的日期
  const [startTime, setStartTime] = useState<any>() // 录像开始时间
  const [endTime, setEndTime] = useState<any>() // 录像结束时间

  const [streamId, setStreamId] = useState<any>()
  const [selRecordIdx, setSelRecordIdx] = useState<any>() // 选择的录像索引

  const [isPause, setIsPause] = useState(false)

  // 根据 deviceId 和 channelId 获取录像列表的参数
  const params = useMemo(() => {
    return {
      deviceId,
      channelId,
      startTime: selDay?.format('YYYY-MM-DD') + ' 00:00:00',
      endTime: selDay?.format('YYYY-MM-DD') + ' 23:59:59',
    }
  }, [channelId, deviceId, selDay])

  // 获取录像列表
  const { isLoading, data: recordList } = useQuery(['videoRecord', params], async () => {
    if (visible && deviceId && channelId) {
      const res: any = await VideoApi.getRecord(params)
      return res?.data?.recordList || []
    } else {
      return []
    }
  })

  const handleStop = useCallback(async () => {
    await VideoApi.stopRecord({
      deviceId,
      channelId,
      streamId,
    })
    setIsPause(false)
    setStreamId(undefined)
  }, [channelId, deviceId, streamId])

  // 获取播放的url
  const { mutate: onStartRecord, isLoading: isStartLoading } = useMutation(
    ['startRecord'],
    async (param: any) => {
      destroy()
      if (streamId) {
        handleStop()
      }
      const res: any = await VideoApi.startRecord(param)
      return {
        code: res.code,
        data: res.data,
      }
    },
    {
      onSuccess: ({ code, data }) => {
        if (code !== 200) {
          setVideoUrl(undefined)
          setStreamId(undefined)
          return
        }
        const { ws_flv, wss_flv, mediaInfo } = data
        setVideoUrl((p: string) => {
          if (window.location.protocol === 'https:') {
            console.log('wss_flv：' + wss_flv)

            if (p === wss_flv) {
              init()
            }
            return wss_flv
          } else {
            console.log('ws_flv：' + ws_flv)

            if (p === ws_flv) {
              init()
            }
            return ws_flv
          }
        })
        setStreamId(mediaInfo.stream)
        setIsPause(false)
      },
    },
  )

  // 当 startTime 或 endTime 改变时，触发录像播放
  useEffect(() => {
    if (startTime && endTime) {
      onStartRecord({
        deviceId,
        channelId,
        startTime,
        endTime,
      })
    }
  }, [channelId, deviceId, endTime, onStartRecord, startTime])

  // 当 videoUrl改变且 visible 为 true 时，自动播放视频
  useEffect(() => {
    if (visible && !!videoUrl) {
      player.current?.play() // 获取到 videoUrl 后自动播放
    }
  }, [isStartLoading, player, videoUrl, visible])

  // 选择某个日期
  const onDayChange = useCallback(
    (v: any) => {
      setSelDay(v)
      setVideoUrl(undefined)
      setStartTime(undefined)
      setEndTime(undefined)
      setSelRecordIdx(undefined)
      if (streamId) {
        handleStop()
      }
      destroy()
    },
    [destroy, handleStop, streamId],
  )

  // 选择某个时间段
  const onSelRecord = useCallback(
    (
      idx: any,
      item: {
        startTime: string
        endTime: string
      },
    ) => {
      if (isStartLoading) return
      setSelRecordIdx(idx)
      setStartTime(item.startTime)
      setEndTime(item.endTime)
    },
    [isStartLoading],
  )

  // 选择具体的时间段
  const onTimeChange = useCallback((v: any) => {
    setSelRecordIdx(undefined)
    setStartTime(v?.[0]?.format('YYYY-MM-DD HH:mm:ss'))
    setEndTime(v?.[1]?.format('YYYY-MM-DD HH:mm:ss'))
  }, [])
  const handleStart = useCallback(() => {
    onStartRecord({
      deviceId,
      channelId,
      startTime: startTime ?? selDay?.format('YYYY-MM-DD') + ' 00:00:00',
      endTime: endTime ?? selDay?.format('YYYY-MM-DD') + ' 23:59:59',
    })
  }, [channelId, deviceId, endTime, onStartRecord, selDay, startTime])
  const handlePause = useCallback(async () => {
    await VideoApi.pauseRecord({
      streamId,
    })

    setIsPause(true)
  }, [streamId])
  const handleResume = useCallback(async () => {
    await VideoApi.resumeRecord({
      streamId,
    })
    setIsPause(false)
  }, [streamId])

  const onDrawerCancel = useCallback(() => {
    destroy()
    setVideoUrl(undefined)
    setSelDay(dayjs())
    setStartTime(undefined)
    setEndTime(undefined)
    setSelRecordIdx(undefined)
    if (streamId) {
      handleStop()
    }
    onCancel()
  }, [destroy, handleStop, onCancel, streamId])
  return (
    <Drawer
      placement={'right'}
      width={'100%'}
      onClose={onDrawerCancel}
      open={visible}
      style={{
        padding: '0px',
      }}
      title={
        <div
          onClick={onDrawerCancel}
          style={{
            cursor: 'pointer',
          }}
        >
          <Icon name="back" size={20} />
          {t('$设备录像$')}
        </div>
      }
    >
      <div className={styles.videoRecord}>
        <div className={styles.left}>
          <DatePicker
            value={selDay}
            onChange={onDayChange}
            style={{
              width: '100%',
            }}
            disabled={isStartLoading}
            clearIcon={false}
          />

          <div className={styles.list}>
            {isLoading && (
              <div className={styles['cron-run-loading']}>
                <Spin size="large" />
              </div>
            )}

            {recordList?.map(
              (
                item: {
                  startTime: string
                  endTime: string
                },
                idx: number,
              ) => {
                return (
                  <div
                    className={cx(styles.item, {
                      [styles.active]: selRecordIdx === idx,
                    })}
                    // eslint-disable-next-line react/no-array-index-key
                    key={idx}
                    onClick={() => onSelRecord(idx, item)}
                  >
                    <Icon name={'camera1'} size={12} color="#A1C9FF" />
                    {item.startTime?.split(' ')?.[1]} - {item.endTime?.split(' ')?.[1]}
                  </div>
                )
              },
            )}
            {recordList?.length === 0 && (
              <div className={styles.nodata}>
                <div className={styles.icon} />
                {t('$暂无数据$')}
              </div>
            )}
          </div>
        </div>
        <div className={styles.right}>
          <div className={styles.video}>
            {isStartLoading && (
              <div className={styles['cron-run-loading']}>
                <Spin size="large" />
              </div>
            )}
            <div className={styles.player_box} id="videoRecord" />
          </div>
          <div className={styles.control}>
            <div className={styles.date}>
              <DatePicker.RangePicker
                placeholder={[t('$请选择开始时间$'), t('$请选择结束时间$')]}
                style={{
                  width: 350,
                }}
                picker={'time'}
                onChange={onTimeChange}
                allowClear={false}
                disabled={isStartLoading || recordList?.length === 0}
                value={
                  startTime && endTime
                    ? [dayjs(startTime), dayjs(endTime)]
                    : [
                        dayjs(selDay?.format('YYYY-MM-DD') + ' 00:00:00'),
                        dayjs(selDay?.format('YYYY-MM-DD') + ' 23:59:59'),
                      ]
                }
              />

              <div className={styles.operate}>
                <Tooltip placement="top" title={t('$播放$')}>
                  <Button
                    className={styles.item}
                    onClick={handleStart}
                    loading={isStartLoading}
                    disabled={recordList?.length === 0}
                  >
                    <Icon name={'start'} size={12} color="#424242" />
                  </Button>
                </Tooltip>

                {streamId && !isPause && (
                  <Tooltip placement="top" title={t('$暂停$')}>
                    <Button className={styles.item} onClick={handlePause} disabled={isStartLoading}>
                      <Icon name={'pause1'} size={12} color="#424242" />
                    </Button>
                  </Tooltip>
                )}
                {streamId && !!isPause && (
                  <Tooltip placement="top" title={t('$恢复$')}>
                    <Button
                      className={styles.item}
                      onClick={handleResume}
                      disabled={isStartLoading}
                    >
                      <Icon name={'resume'} size={12} color="#424242" />
                    </Button>
                  </Tooltip>
                )}
              </div>
            </div>

            <TimeSlider
              setStartTime={setStartTime}
              setEndTime={setEndTime}
              startTime={startTime}
              endTime={endTime}
              selDay={selDay}
              setSelRecordIdx={setSelRecordIdx}
              disabled={isStartLoading || recordList?.length === 0}
            />
          </div>
        </div>
      </div>
    </Drawer>
  )
}
export default VideoRecord
