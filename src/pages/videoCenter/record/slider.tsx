/*
 * @Author: liuyue
 * @Date: 2024-10-23 09:24:33
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-23 14:48:56
 * @Description:
 *
 * Copyright (c) 2024 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import React, { useEffect, useState, useCallback, useRef } from 'react'
import { Slider } from 'antd'

// 一天的秒数
const secondsInADay = 24 * 60 * 60

// 将秒数转换为时间格式 (HH:MM:SS)
function secondsToTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600)
    .toString()
    .padStart(2, '0')
  const mins = Math.floor((seconds % 3600) / 60)
    .toString()
    .padStart(2, '0')
  const secs = (seconds % 60).toString().padStart(2, '0')
  return `${hrs}:${mins}:${secs}`
}

// 将时间格式 (HH:MM:SS) 转换为秒数
function timeToSeconds(time: string): number {
  const [hrs, mins, secs] = time.split(':').map(Number)
  return hrs * 3600 + mins * 60 + secs
}

interface TimeSliderProps {
  startTime: string
  setStartTime: (time: string) => void
  endTime: string
  setEndTime: (time: string) => void
  setSelRecordIdx: (v: any) => void
  selDay: any
  disabled: boolean
}

const TimeSlider: React.FC<TimeSliderProps> = ({
  startTime,
  setStartTime,
  endTime,
  setEndTime,
  selDay,
  setSelRecordIdx,
  disabled,
}) => {
  const [range, setRange] = useState<[number, number]>([0, secondsInADay]) // 时间范围
  const prevStartTime = useRef<string>(startTime) // 记录上一次的开始时间
  const prevEndTime = useRef<string>(endTime) // 记录上一次的结束时间

  useEffect(() => {
    if (startTime && endTime) {
      if (prevStartTime.current !== startTime || prevEndTime.current !== endTime) {
        // 如果开始时间或结束时间变化，更新时间范围
        const newStartTime = timeToSeconds(startTime.split(' ')[1])
        const newEndTime = timeToSeconds(endTime.split(' ')[1])
        setRange([newStartTime, newEndTime])
        prevStartTime.current = startTime
        prevEndTime.current = endTime
      }
    } else {
      setRange([0, secondsInADay]) // 如果没有时间设置，默认范围为整天
    }
  }, [startTime, endTime])

  // 处理滑动条变化
  const handleChange = useCallback((value: [number, number]) => {
    setRange(value)
  }, [])

  // 处理滑动条变化完成后的时间更新
  const handleChangeTime = useCallback(
    (value: [number, number]) => {
      const formattedStartTime = `${selDay.format('YYYY-MM-DD')} ${secondsToTime(value[0])}`
      const formattedEndTime = `${selDay.format('YYYY-MM-DD')} ${secondsToTime(value[1])}`
      setRange(value)
      setStartTime(formattedStartTime)
      setEndTime(formattedEndTime)
      setSelRecordIdx(undefined) // 重置选择的录像索引
    },
    [selDay, setStartTime, setEndTime, setSelRecordIdx],
  )

  return (
    <div>
      <Slider
        range
        min={0}
        max={secondsInADay}
        step={1}
        value={range}
        onChange={handleChange}
        onAfterChange={handleChangeTime}
        disabled={disabled}
        tipFormatter={(value) => secondsToTime(value as number)} // 显示提示信息
        marks={{
          0: '00:00',
          3600: '01:00',
          7200: '02:00',
          10800: '03:00',
          14400: '04:00',
          18000: '05:00',
          21600: '06:00',
          25200: '07:00',
          28800: '08:00',
          32400: '09:00',
          36000: '10:00',
          39600: '11:00',
          43200: '12:00',
          46800: '13:00',
          50400: '14:00',
          54000: '15:00',
          57600: '16:00',
          61200: '17:00',
          64800: '18:00',
          68400: '19:00',
          72000: '20:00',
          75600: '21:00',
          79200: '22:00',
          82800: '23:00',
          86400: '24:00',
        }}
      />
    </div>
  )
}

export default TimeSlider
