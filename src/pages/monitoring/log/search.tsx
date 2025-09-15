/*
 * @Author:  liuyue
 * @Date:  2023-07-25 10:25:40
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-15 10:27:14
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Form, Input, Button, Select, DatePicker } from 'antd'
import type { RangePickerProps } from 'antd/es/date-picker'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { range } from 'lodash'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
type RangeValue = [Dayjs | null, Dayjs | null] | null
interface IP {
  onSearch?: (values: any) => void
  logTypeOp: any
  form: any
  didFromUrl: any
}
const SearchForm: React.FC<IP> = ({ onSearch, logTypeOp, form, didFromUrl }) => {
  const { t } = useTranslation('monitoring')
  const [dates, setDates] = useState<RangeValue>(null)
  const [value, setValue] = useState<RangeValue>(null)

  // useEffect(() => {
  //   form.setFieldsValue({
  //     ...form.getFieldsValue(),
  //     did: didFromUrl,
  //   })
  //   onSearch?.({
  //     ...form.getFieldsValue(),
  //     did: didFromUrl,
  //   })
  // }, [didFromUrl, form, onSearch])

  // 自定义日期选择
  const onDayChange = (_v: any) => {
    setValue(_v)
  }
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    //不能选择当天之后得日期且不能选择30天以前得日期 日期范围是1天以内
    if (!dates) {
      return (current && current > dayjs().endOf('day')) || current < dayjs().subtract(30, 'day')
    }
    const tooLate = dates[0] && current.diff(dates[0], 'days') >= 2
    const tooEarly = dates[1] && dates[1].diff(current, 'days') >= 1
    return (
      !!tooEarly ||
      !!tooLate ||
      (current && current > dayjs().endOf('day')) ||
      current < dayjs().subtract(30, 'day')
    )
  }
  const disabledDateTime = (date: any, partial: any) => {
    console.log(date?.format('YYYY-MM-DD HH:mm:ss'), partial)
    if (!dates) {
      return {}
    }
    if (partial === 'start' && dates[1]) {
      //同一天不限制时分秒
      if (dates[1]?.format('DD') === date?.format('DD')) {
        return {}
      }
      const [h, m, s] = dates[1]?.format('HH:mm:ss').split(':')
      if (date) {
        //date当前数据 dates[1]已选择的结束时间
        const [h1] = date?.format('HH:mm:ss').split(':')
        if (dates[1]?.format('DD') === date?.format('DD') || h1 > h) {
          return {
            disabledHours: () => range(0, 24).splice(0, parseInt(h, 10)),
          }
        } else {
          return {
            disabledHours: () => range(0, 24).splice(0, parseInt(h, 10)),
            disabledMinutes: () => range(0, parseInt(m, 10)),
            disabledSeconds: () => range(0, parseInt(s, 10)),
          }
        }
      } else {
        return {
          disabledHours: () => range(0, 24).splice(0, parseInt(h, 10)),
          disabledMinutes: () => range(0, parseInt(m, 10)),
          disabledSeconds: () => range(0, parseInt(s, 10)),
        }
      }
    }
    if (partial === 'end' && dates[0]) {
      if (dates[0]?.format('DD') === date?.format('DD')) {
        return {}
      }
      const [h, m, s] = dates[0]?.format('HH:mm:ss').split(':')
      if (date) {
        const [h1] = date?.format('HH:mm:ss').split(':')
        if (h1 < h) {
          return {
            disabledHours: () => range(0, 24).splice(parseInt(h, 10) + 1, 24),
          }
        } else {
          return {
            disabledHours: () => range(0, 24).splice(parseInt(h, 10) + 1, 24),
            disabledMinutes: () => range(parseInt(m, 10) + 1, 60),
            disabledSeconds: () => range(parseInt(s, 10) + 1, 60),
          }
        }
      } else {
        return {
          disabledHours: () => range(0, 24).splice(parseInt(h, 10) + 1, 24),
          disabledMinutes: () => range(parseInt(m, 10) + 1, 60),
          disabledSeconds: () => range(parseInt(s, 10) + 1, 60),
        }
      }
    }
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
  const handleReset = () => {
    setValue([dayjs().startOf('day'), dayjs().endOf('day')])
    setDates(null)
    const didV = form.getFieldValue('did')
    form.setFieldsValue({
      did: didV,
      time: [dayjs().startOf('day'), dayjs().endOf('day')],
      traceId: undefined,
      messageId: undefined,
      logType: undefined,
      success: undefined,
    })
    onSearch?.({
      did: didV,
      startTime: new Date(dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
      endTime: new Date(dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime(),
    })
  }
  return (
    <Form layout="inline" form={form}>
      <Form.Item name="did">
        <Input
          placeholder={t('$请输入设备系统ID(必填)$')}
          style={{
            width: 200,
          }}
          maxLength={30}
          allowClear
        />
      </Form.Item>
      <Form.Item name="traceId">
        <Input
          placeholder={t('$请输入TraceID$')}
          style={{
            width: 140,
          }}
          maxLength={30}
          allowClear
        />
      </Form.Item>
      <Form.Item name="messageId">
        <Input
          placeholder={t('$请输入MessageID$')}
          style={{
            width: 150,
          }}
          maxLength={30}
          allowClear
        />
      </Form.Item>
      <Form.Item name="logType">
        <Select
          options={logTypeOp}
          placeholder={t('$请选择业务类型$')}
          style={{
            width: 140,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
      <Form.Item name="success">
        <Select
          options={[
            {
              label: t('$成功$'),
              value: true,
            },
            {
              label: t('$失败$'),
              value: false,
            },
          ]}
          placeholder={t('$请选择消息状态$')}
          style={{
            width: 140,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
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
          disabledTime={disabledDateTime}
          onOpenChange={onOpenChange}
          onCalendarChange={(val) => {
            setDates(val)
          }}
        />
      </Form.Item>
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
export default SearchForm
