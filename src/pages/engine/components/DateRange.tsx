/*
 * @Author: linqibin
 * @Date: 2023-05-31 14:35:37
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-23 11:09:08
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Cascader, DatePicker, Input, Select, Space } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { DayOptions, TypeEnum, TypeOptions, MonthDayOptions } from './const'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
interface IP {
  value?: string
  onChange?: (value?: string) => void
}
const DateRange: React.FC<IP> = ({ value, onChange }) => {
  const { t } = useTranslation('engine')
  const [type, setType] = useState(TypeEnum.EVERYYEAR)
  //   类型选择
  const onTypeChagnge = (v: TypeEnum) => {
    setType(v)
    if (v === TypeEnum.EVERYDAY) {
      onChange?.('')
    } else {
      onChange?.(undefined)
    }
  }

  //   每月的日期选择
  const [startDay, setStartDay] = useState<string>()
  const [endDay, setEndDay] = useState<string>()
  // 选择开始日期
  const onStartDayChange = (v: string) => {
    setStartDay(v)
    setEndDay(undefined)
  }
  // 结束日期选项，大于等于开始日期
  const EndDayOptions = useMemo(() => {
    if (!startDay) {
      return []
    }
    const start = Number(startDay)
    return DayOptions.filter((item) => Number(item.value) >= start)
  }, [startDay])
  // 选择结束日期
  const onEndDayChange = (v: string) => {
    setEndDay(v)
    onChange?.(`XXXX-XX-${startDay},XXXX-XX-${v}`)
  }

  //   每年的日期选择
  const [startMonthDay, setStartMonthDay] = useState<string[]>([])
  const [endMonthDay, setEndMonthDay] = useState<string[]>([])
  // 选择开始日期
  const onStartMonthDayChange = (v: string[]) => {
    console.log(v)
    setStartMonthDay(v)
    setEndMonthDay([])
  }
  //   结束日期选项，大于等于开始日期
  const EndMonthDayOptions = useMemo(() => {
    if (!startMonthDay.length) {
      return []
    }
    return MonthDayOptions.filter((item) => Number(item.value) >= Number(startMonthDay[0])).map(
      (item, index) => {
        if (index === 0) {
          return {
            ...item,
            children: item.children?.filter(
              (child) => Number(child.value) >= Number(startMonthDay[1]),
            ),
          }
        }
        return item
      },
    )
  }, [startMonthDay])
  // 选择结束日期
  const onEndMonthDayChange = (v: string[]) => {
    setEndMonthDay(v)
    onChange?.(`XXXX-${startMonthDay[0]}-${startMonthDay[1]},XXXX-${v[0]}-${v[1]}`)
  }
  useEffect(() => {
    if (typeof value !== 'string') {
      return
    }
    if (value.startsWith('XXXX-XX')) {
      // 每月
      setType(TypeEnum.EVERYMONTH)
      setStartDay(value.split(',')[0].split('-')[2])
      setEndDay(value.split(',')[1].split('-')[2])
    } else if (value.startsWith('XXXX')) {
      // 每年
      setType(TypeEnum.EVERYYEAR)
      setStartMonthDay(value.replaceAll('XXXX-', '').split(',')[0].split('-'))
      setEndMonthDay(value.replaceAll('XXXX-', '').split(',')[1].split('-'))
    } else if (value === '') {
      // 每天
      setType(TypeEnum.EVERYDAY)
    } else {
      // 自定义
      setType(TypeEnum.CUSTOM)
    }
  }, [value])

  //  自定义日期选择
  const onDayChange = (_v: any, formatString: [string, string]) => {
    onChange?.(formatString.join(','))
  }
  return (
    <>
      <Select
        options={TypeOptions}
        value={type}
        onChange={onTypeChagnge}
        style={{
          marginBottom: 16,
        }}
        allowClear
        showSearch
        optionFilterProp="label"
      />
      {type === TypeEnum.CUSTOM && (
        <DatePicker.RangePicker
          style={{
            width: '100%',
            marginBottom: 16,
          }}
          value={
            value
              ? [dayjs(value.split(',')[0], 'YYYY-MM-DD'), dayjs(value.split(',')[1], 'YYYY-MM-DD')]
              : undefined
          }
          onChange={onDayChange}
        />
      )}
      {type === TypeEnum.EVERYMONTH && (
        <Space.Compact
          style={{
            width: '100%',
            marginBottom: 16,
          }}
        >
          <Select
            placeholder={t('$选择开始日期$')}
            options={DayOptions}
            allowClear={false}
            value={startDay}
            onChange={onStartDayChange}
            style={{
              width: 'calc(50% - 25px)',
            }}
          />
          <Input
            value="~"
            readOnly
            style={{
              textAlign: 'center',
              width: 50,
            }}
          />
          <Select
            placeholder={t('$选择结束日期$')}
            options={EndDayOptions}
            allowClear={false}
            value={endDay}
            onChange={onEndDayChange}
            style={{
              width: 'calc(50% - 25px)',
            }}
          />
        </Space.Compact>
      )}
      {type === TypeEnum.EVERYYEAR && (
        <Space.Compact
          style={{
            width: '100%',
            marginBottom: 16,
          }}
        >
          <Cascader
            placeholder={t('$选择开始日期$')}
            options={MonthDayOptions}
            allowClear={false}
            style={{
              width: 'calc(50% - 25px)',
            }}
            value={startMonthDay}
            onChange={onStartMonthDayChange as any}
          />
          <Input
            value="~"
            readOnly
            style={{
              textAlign: 'center',
              width: 50,
            }}
          />
          <Cascader
            placeholder={t('$选择结束日期$')}
            options={EndMonthDayOptions}
            allowClear={false}
            style={{
              width: 'calc(50% - 25px)',
            }}
            value={endMonthDay}
            onChange={onEndMonthDayChange as any}
          />
        </Space.Compact>
      )}
    </>
  )
}
export default DateRange
