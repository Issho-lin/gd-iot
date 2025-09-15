/*
 * @Author: liuyue
 * @Date: 2023-05-18 14:36:39
 * @LastEditors: liuyue
 * @LastEditTime: 2023-07-18 11:34:35
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, DatePicker, Modal } from 'antd'
import styles from './index.module.less'
import { Table } from '@components'
import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { DeviceApi } from '@/api/device'
import type { RangePickerProps } from 'antd/es/date-picker'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
type RangeValue = [Dayjs | null, Dayjs | null] | null
const DetailModal: React.FC<{
  visibility: boolean
  onCancel: () => void
  did: number
  identifier: any
}> = ({ visibility, onCancel, did, identifier }) => {
  const { t } = useTranslation('device')
  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const [startTimeData, setStartTimeData] = useState<any>('')
  const [endTimeData, setEndTimeData] = useState<any>('')
  const [dates, setDates] = useState<RangeValue>(null)
  const [value, setValue] = useState<RangeValue>(null)
  const params = useMemo(() => {
    // const s = dayjs(new Date(startTimeData)).format('YYYY-MM-DD HH:mm:ss')
    // const e = dayjs(new Date(endTimeData)).format('YYYY-MM-DD HH:mm:ss')
    // console.log('startTime:', s, 'endTime:', e)
    return {
      ...page,
      identifier: identifier,
      did,
      startTime: startTimeData,
      endTime: endTimeData,
    }
  }, [did, endTimeData, page, identifier, startTimeData])

  //获取列表
  const { isLoading, data: pageList } = useQuery(
    ['attributeDetailPage', params, visibility],
    async () => {
      if (
        !params.did ||
        !visibility ||
        !params?.startTime ||
        !params?.endTime ||
        !params?.identifier
      ) {
        return {
          data: [],
          total: 0,
        }
      }
      const alarmRes: any = await DeviceApi.getPropertyRecordPage(params)
      const alarmData = alarmRes?.data?.records?.map((item: any) => {
        return {
          ...item,
          value: typeof item?.value === 'object' ? JSON.stringify(item?.value) : item?.value,
        }
      })
      return {
        records: alarmData || [],
        total: alarmRes?.data?.total,
      }
    },
  )

  //默认当天
  useEffect(() => {
    if (!visibility) {
      setStartTimeData(null)
      setEndTimeData(null)
      setValue(null)
      setDates(null)
      setPage({
        pageNum: 1,
        pageSize: 10,
      })
    } else {
      setStartTimeData(new Date(dayjs().startOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime())
      setEndTimeData(new Date(dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')).getTime())
      setValue([dayjs().startOf('day'), dayjs().endOf('day')])
      setDates(null)
    }
  }, [visibility])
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

  //  自定义日期选择
  const onDayChange = (_v: any, formatString: [string, string]) => {
    setValue(_v)
    setDates(null)
    const [startTime, endTime] = formatString
    setStartTimeData(new Date(startTime).getTime())
    setEndTimeData(new Date(endTime).getTime())
  }
  const onOpenChange = (open: boolean) => {
    if (open) {
      setDates([null, null])
    } else {
      setDates(null)
    }
  }
  return (
    <Modal
      open={visibility}
      onCancel={onCancel}
      width={700}
      title={t('$查看属性详情$')}
      bodyStyle={{
        padding: '40px 40px',
      }}
      className={styles.attributeDetailModel}
      footer={[
        <Button key="back" onClick={onCancel}>
          {t('$关闭$')}
        </Button>,
      ]}
    >
      <div
        style={{
          height: 500,
        }}
      >
        <div className={styles.search}>
          <DatePicker.RangePicker
            showTime
            placeholder={[t('$请选择开始时间$'), t('$请选择结束时间$')]}
            style={{
              width: 350,
            }}
            onChange={onDayChange}
            allowClear={false}
            disabledDate={disabledDate}
            value={dates || value}
            onOpenChange={onOpenChange}
            onCalendarChange={(val) => {
              setDates(val)
            }}
          />
        </div>
        <Table
          rowKey="time"
          columns={[
            {
              key: 'time',
              title: t('$属性上报时间$'),
              ellipsis: true,
              render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
            },
            {
              key: 'value',
              title: t('$属性值$'),
              ellipsis: true,
            },
          ]}
          dataSource={pageList?.records || []}
          pagination={{
            current: page.pageNum,
            pageSize: page.pageSize,
            total: pageList?.total || 0,
          }}
          scroll={{
            y: 360,
          }}
          onPageChange={setPage}
          loading={isLoading}
        />
      </div>
    </Modal>
  )
}
export default DetailModal
