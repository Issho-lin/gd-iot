/*
 * @Author: liuyue
 * @Date: 2023-05-15 15:07:45
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-19 11:52:59
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { DatePicker, Select } from 'antd'
import { Form, Input } from 'antd'
import { Button } from 'antd'
import { detailMap } from './const'
import { useEffect, useMemo, useState } from 'react'
import type { RangePickerProps } from 'antd/es/date-picker'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import LogSearch from './logSearch'
import { useTranslation } from 'react-i18next'
type RangeValue = [Dayjs | null, Dayjs | null] | null
const Search: React.FC<{
  onSearch?: (values: any) => void
  type: string
  activeKey: string
  modelList: any
  logTypeOp: any
  form: any
}> = ({ onSearch, type, activeKey, modelList, logTypeOp, form }) => {
  const { t } = useTranslation('device')
  const [dates, setDates] = useState<RangeValue>(null)
  const [value, setValue] = useState<RangeValue>(null)
  const info = useMemo(() => {
    const map = detailMap(modelList)
    return map?.[type]
  }, [modelList, type])
  const handleReset = () => {
    if (['serve', 'event', 'original', 'log'].includes(activeKey)) {
      setValue([dayjs().startOf('day'), dayjs().endOf('day')])
      setDates(null)
      form.resetFields()
      onSearch?.({
        startTime: new Date(dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
        endTime: new Date(dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
      })
    } else {
      form.resetFields()
      onSearch?.({})
    }
  }

  // 自定义日期选择
  const onDayChange = (_v: any) => {
    setValue(_v)
  }
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    //不能选择当天之后得日期且不能选择30天以前得日期 日期范围是7天以内
    if (!dates) {
      return (current && current > dayjs().endOf('day')) || current < dayjs().subtract(30, 'day')
    }
    const tooLate = dates[0] && current.diff(dates[0], 'days') >= 7
    const tooEarly = dates[1] && dates[1].diff(current, 'days') >= 7
    return (
      !!tooEarly ||
      !!tooLate ||
      (current && current > dayjs().endOf('day')) ||
      current < dayjs().subtract(30, 'day')
    )
  }
  const onOpenChange = (open: boolean) => {
    if (open) {
      setDates([null, null])
    } else {
      setDates(null)
    }
  }
  useEffect(() => {
    if (dates || value) {
      const v = dates || value
      setTimeout(() => {
        form.setFieldsValue({
          time: v,
        })
      }, 50)
    }
  }, [dates, form, value])
  const handleSearch = () => {
    const time = form.getFieldValue('time')
    onSearch?.({
      ...form.getFieldsValue(),
      time: undefined,
      startTime: time ? new Date(time[0].format('YYYY-MM-DD HH:mm:ss')).getTime() : undefined,
      endTime: time ? new Date(time[1].format('YYYY-MM-DD HH:mm:ss')).getTime() : undefined,
    })
  }
  return (
    <Form layout="inline" form={form}>
      {type === 'log' && <LogSearch logTypeOp={logTypeOp} form={form} />}
      {info.select.show && (
        <Form.Item name={info.select.name}>
          <Select
            options={info.select?.options || []}
            placeholder={info.select.placeholder}
            style={{
              width: 195,
            }}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
      )}
      {info.input.show && (
        <Form.Item name={info.input.name}>
          <Input
            placeholder={info.input.placeholder}
            style={{
              width: 320,
            }}
            maxLength={30}
          />
        </Form.Item>
      )}
      {info.data.show && (
        <Form.Item name="time">
          <DatePicker.RangePicker
            showTime
            placeholder={[t('$请选择开始时间$'), t('$请选择结束时间$')]}
            style={{
              width: 350,
            }}
            onChange={onDayChange}
            allowClear={false}
            disabledDate={disabledDate}
            onOpenChange={onOpenChange}
            onCalendarChange={(val) => {
              setDates(val)
            }}
          />
        </Form.Item>
      )}
      <Form.Item>
        <Button type="primary" onClick={handleSearch}>
          {t('$搜索$')}
        </Button>
      </Form.Item>
      <Form.Item>
        <Button type="primary" onClick={handleReset}>
          {t('$重置$')}
        </Button>
      </Form.Item>
    </Form>
  )
}
export default Search
