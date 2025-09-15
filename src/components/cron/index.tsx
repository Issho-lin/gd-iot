/*
 * @Author: linqibin
 * @Date: 2023-05-16 11:14:29
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-28 15:44:34
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import {
  useState,
  useImperativeHandle,
  useContext,
  useCallback,
  useMemo,
  forwardRef,
  // useEffect,
} from 'react'
import type { TabsProps } from 'antd'
import { Spin } from 'antd'
import { Input, Tabs } from 'antd'
import * as cronjsMatcher from '@datasert/cronjs-matcher'
// import SecondPane from './SecondPane'
import MinutePane from './MinutePane'
import HourPane from './HourPane'
import DayPane from './DayPane'
import MonthPane from './MonthPane'
import WeekPane from './WeekPane'
// import YearPane from './YearPanel'

import {
  // secondRegex,
  minuteRegex,
  hourRegex,
  dayRegex,
  monthRegex,
  weekRegex,
  secondRegex,
  // yearRegex,
} from './cron-regex'
import './index.less'
import QnnReactCronContext from './GlobalContext'
import Button from '../button'
import dayjs from 'dayjs'
// import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
QnnReactCronContext.displayName = 'qnn-react-cron config provider'
const QnnReactCronContextProvider = QnnReactCronContext.Provider
interface IP {
  style?: React.CSSProperties
  value?: string
  onChange?: (value: string) => void
  panesShow?: {
    second?: boolean
    minute?: boolean
    hour?: boolean
    day?: boolean
    week?: boolean
    month?: boolean
    year?: boolean
  }
  defaultTab?: string
  isView?: boolean
}
export interface ICronRef {
  parseToUI?: (value: string) => Promise<any>
}
const Cron: React.ForwardRefRenderFunction<ICronRef, IP> & {
  Provider: typeof QnnReactCronContextProvider
} = (props, ref) => {
  const { t } = useTranslation('components')
  const { language } = useContext(QnnReactCronContext)
  const { paneTitle } = language
  const {
    style,
    // value,
    onChange,
    panesShow = {},
    defaultTab = 'second',
    isView = false,
  } = props
  const [currentTab, setCurrentTab] = useState(defaultTab)
  // const [second, setSecond] = useState('*')
  const [minute, setMinute] = useState('*')
  const [hour, setHour] = useState('*')
  const [day, setDay] = useState('*')
  const [month, setMonth] = useState('*')
  const [week, setWeek] = useState('?')
  // const [year, setYear] = useState('*')

  const cronExp = useMemo(() => {
    return [0, minute, hour, day, month, week].join(' ')
  }, [minute, hour, day, month, week])
  const onParse = useCallback((value: string) => {
    return new Promise((resolve) => {
      if (value) {
        try {
          let [secondVal, minuteValue, hourVal, dayVal, monthVal, weekVal] = value.split(' ')
          secondVal = secondRegex.test(secondVal) ? secondVal : '*'
          minuteValue = minuteRegex.test(minuteValue) ? minuteValue : '*'
          hourVal = hourRegex.test(hourVal) ? hourVal : '*'
          dayVal = dayRegex.test(dayVal) ? dayVal : '*'
          monthVal = monthRegex.test(monthVal) ? monthVal : '*'
          weekVal = weekRegex.test(weekVal) ? weekVal : '?'
          weekVal = dayVal !== '?' ? '?' : weekVal
          // console.log('yearVal', value.split(" "), yearVal, yearRegex.test(yearVal))
          // return;
          // yearVal = yearRegex.test(yearVal) ? yearVal : '*'
          // setSecond(secondVal)
          setMinute(minuteValue)
          setHour(hourVal)
          setDay(dayVal)
          setMonth(monthVal)
          setWeek(weekVal)
          // setYear(yearVal)
          resolve({
            value,
            secondVal,
            minuteValue,
            hourVal,
            dayVal,
            monthVal,
            weekVal,
            // yearVal,
          })
        } catch (error) {
          // setSecond('*')
          setMinute('*')
          setHour('*')
          setDay('*')
          setMonth('*')
          setWeek('?')
          // setYear('*')
          resolve({})
        }
      } else {
        // setSecond('*')
        setMinute('*')
        setHour('*')
        setDay('*')
        setMonth('*')
        setWeek('?')
        // setYear('*')
        resolve({})
      }
    })
  }, [])
  const onGenerate = () => {
    if (onChange) {
      onChange(cronExp)
    }
  }
  const onChangeDay = useCallback((v: string) => {
    console.log('day----', v)
    setDay(v)
    if (v !== '?') {
      setWeek('?')
    }
  }, [])
  const onChangeWeek = useCallback((v: string) => {
    console.log('week----', v)
    setWeek(v)
    if (v !== '?') {
      setDay('?')
    }
  }, [])
  useImperativeHandle(
    ref,
    () => ({
      parseToUI: onParse,
    }),
    [onParse],
  )
  const items = useMemo<TabsProps['items']>(() => {
    return [
      // {
      //   key: 'second',
      //   label: paneTitle.second || '秒',
      //   forceRender: true,
      //   children: <SecondPane value={second} onChange={setSecond} />,
      // },
      {
        key: 'minute',
        label: paneTitle.minute || t('$分$'),
        forceRender: true,
        children: <MinutePane value={minute} onChange={setMinute} />,
        disabled: isView,
      },
      {
        key: 'hour',
        label: paneTitle.hour || t('$时$'),
        forceRender: true,
        children: <HourPane value={hour} onChange={setHour} />,
        disabled: isView,
      },
      {
        key: 'day',
        label: paneTitle.day || t('$日$'),
        forceRender: true,
        children: <DayPane value={day} onChange={onChangeDay} />,
        disabled: isView,
      },
      {
        key: 'month',
        label: paneTitle.month || t('$月$'),
        forceRender: true,
        children: <MonthPane value={month} onChange={setMonth} />,
        disabled: isView,
      },
      {
        key: 'week',
        label: paneTitle.week || t('$周$'),
        forceRender: true,
        children: <WeekPane value={week} onChange={onChangeWeek} />,
        disabled: isView,
      },
      // {
      //   key: 'year',
      //   label: paneTitle.year || '年',
      //   forceRender: true,
      //   children: <YearPane value={year} onChange={setYear} />,
      // },
      //   @ts-ignore
    ].filter((item) => panesShow[item.key] !== false)
  }, [
    day,
    hour,
    isView,
    minute,
    month,
    onChangeDay,
    onChangeWeek,
    paneTitle.day,
    paneTitle.hour,
    paneTitle.minute,
    paneTitle.month,
    paneTitle.week,
    panesShow,
    week,
  ])

  // const getRunTimes = useCallback(() => {
  //   const worker = new Worker(new URL('/src/workers/cronWorker.js', import.meta.url))
  //   worker.postMessage({ cronExp })
  //   worker.onmessage = (e) => {
  //     console.log(e.data)
  //   }
  //   return () => {
  //     worker.terminate()
  //   }
  // }, [cronExp])

  // useEffect(() => {
  //   getRunTimes()
  // }, [getRunTimes])

  const [isLoading, setIsLoading] = useState(false)
  const [runTimes, setRunTimes] = useState<string[]>([])
  const onRun = () => {
    setIsLoading(true)
    setTimeout(() => {
      console.time()
      const times = cronjsMatcher.getFutureMatches(cronExp, {
        matchCount: 10,
        timezone: 'Asia/Shanghai',
        hasSeconds: true,
      })
      console.log(times)
      console.timeEnd()
      setRunTimes(times.map((item) => dayjs(item).format('YYYY-MM-DD HH:mm:ss')))
      setIsLoading(false)
    }, 300)
  }
  return (
    <div className={'qnn-react-cron'} style={style}>
      <Tabs
        activeKey={currentTab}
        onChange={setCurrentTab}
        className={'Tabs'}
        items={items}
        tabBarExtraContent={
          <Button type="primary" onClick={onGenerate}>
            {t('$生成$')}
          </Button>
        }
      />
      <br />

      <div className="cron-exp-box">
        <div className="cron-exp-box-title">{t('$表达式$')}</div>
        <div
          style={{
            marginBottom: 16,
          }}
        >
          <label>{t('$Cron表达式$')}</label>
          <Input value={cronExp} readOnly />
        </div>
        <div>
          <label>
            {t('$最近10次运行时间$')}{' '}
            <Button type="link" onClick={onRun}>
              {t('$解析$')}
            </Button>
          </label>
          <Input.TextArea rows={4} readOnly value={runTimes.join('\n')} />
        </div>
      </div>
      {isLoading && (
        <div className="cron-run-loading">
          <Spin size="large" />
        </div>
      )}
    </div>
  )
}
Cron.Provider = QnnReactCronContextProvider
export default forwardRef(Cron)
