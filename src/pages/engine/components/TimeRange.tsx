/*
 * @Author: linqibin
 * @Date: 2023-05-18 08:53:47
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-28 15:56:29
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { WeekDayOpt } from '@/constans/common'
import { CheckCard } from '@components'
import { Col, Row, Select, TimePicker } from 'antd'
import { TimeRangeTypeOpt, TimeRangeType } from '@/constans/engine'
import dayjs from 'dayjs'
import DateRange from './DateRange'
import styles from './TimeRange.module.less'
import { useTranslation } from 'react-i18next'
interface IP {
  style?: React.CSSProperties
  value?: {
    type?: `${TimeRangeType}`
    date?: string
    startTime?: string
    endTime?: string
  }
  onChange?: (value: IP['value']) => void
  checkCardWidth?: number
  isView?: boolean
}
export const validator = (_rules: any, value: IP['value']) => {
  if (!value?.startTime || !value.endTime) {
    return Promise.reject(new Error(t('$请选择时间段$')))
  }
  console.log(value)
  if (value?.type === TimeRangeType.WEEK && !value.date) {
    return Promise.reject(new Error(t('$请选择具体的日期$')))
  }
  return Promise.resolve()
}
const TimeRange: React.FC<IP> = ({ style, value, onChange, checkCardWidth, isView = false }) => {
  const { t } = useTranslation('engine')
  const onChangeType = (v: `${TimeRangeType}`) => {
    onChange?.({
      type: v,
      startTime: value?.startTime,
      endTime: value?.endTime,
    })
  }
  const onTimeChange = (_v: any, formatString: [string, string]) => {
    const [startTime, endTime] = formatString
    onChange?.({
      ...value,
      startTime,
      endTime,
    })
  }
  const onWeekChange = (keys: React.Key[]) => {
    onChange?.({
      ...value,
      date: keys.join(','),
    })
  }
  const onDayChange = (v: string) => {
    console.log(v)
    onChange?.({
      ...value,
      date: v,
    })
  }
  return (
    <div className={styles['time-range']} style={style}>
      <Select
        options={TimeRangeTypeOpt}
        value={value?.type}
        onChange={onChangeType}
        style={{
          marginBottom: 16,
        }}
        placeholder={t('$选择周期$')}
        allowClear
        showSearch
        optionFilterProp="label"
      />
      {value?.type === TimeRangeType.WEEK ? (
        <CheckCard.Group
          value={value.date?.split(',')?.filter((item) => item !== '')}
          onChange={onWeekChange}
        >
          <Row justify="space-between">
            {WeekDayOpt.map((item) => (
              <Col
                key={item.value}
                style={{
                  marginBottom: 16,
                }}
              >
                <CheckCard
                  value={`${item.value}`}
                  style={{
                    width: checkCardWidth,
                  }}
                  isView={isView}
                >
                  {item.label}
                </CheckCard>
              </Col>
            ))}
          </Row>
        </CheckCard.Group>
      ) : value?.type === TimeRangeType.DAY ? (
        // <DatePicker.RangePicker
        //   placeholder={['开始日期', '结束日期']}
        //   style={{ width: '100%', marginBottom: 16 }}
        //   allowClear={false}
        //   value={
        //     value?.date
        //       ? [
        //           dayjs(value.date.split(',')[0], 'YYYY-MM-DD'),
        //           dayjs(value.date.split(',')[1], 'YYYY-MM-DD'),
        //         ]
        //       : undefined
        //   }
        //   onChange={onDayChange}
        // />
        <DateRange value={value.date} onChange={onDayChange as any} />
      ) : null}
      <TimePicker.RangePicker
        placeholder={[t('$开始时间$'), t('$结束时间$')]}
        style={{
          width: '100%',
        }}
        value={
          value?.startTime && value.endTime
            ? [dayjs(value?.startTime, 'HH:mm:ss'), dayjs(value?.endTime, 'HH:mm:ss')]
            : undefined
        }
        onChange={onTimeChange}
        allowClear={false}
      />
    </div>
  )
}
export default TimeRange
