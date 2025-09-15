/*
 * @Author:  liuyue
 * @Date: 2023-08-08 18:24:07
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 11:09:13
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import type { AlarmLevel, AlarmPushStatus } from '@/constans/alarm'
import {
  AlarmDeviceStatusMap,
  AlarmLevelColorMap,
  AlarmLevelMap,
  AlarmPushStatusMap,
} from '@/constans/alarm'
import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import PointStatus from '@/components/status/point'
import { Status } from '@components'
type i18nKey = i18nKeys<'monitoring'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'monitoring',
  })
}
export const _columns = [
  {
    key: 'alarmTime',
    title: t('$告警时间$'),
    ellipsis: true,
    width: 160,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
  {
    key: 'deviceName',
    title: t('$设备名称$'),
    ellipsis: true,
  },
  {
    key: 'deviceNumber',
    title: t('$设备ID$'),
    ellipsis: true,
  },
  {
    key: 'did',
    title: t('$系统ID$'),
    ellipsis: true,
  },
  {
    key: 'productName',
    title: t('$产品$'),
    ellipsis: true,
  },
  {
    key: 'alarmLevel',
    title: t('$告警等级$'),
    ellipsis: true,
    render: (value: AlarmLevel) => {
      const label = AlarmLevelMap.get(value)
      return label ? (
        <PointStatus color={AlarmLevelColorMap.get(value)} label={AlarmLevelMap.get(value)} />
      ) : (
        '--'
      )
    },
  },
  {
    key: 'projectName',
    title: t('$所属项目$'),
    ellipsis: true,
  },
  {
    key: 'alarmStatus',
    title: t('$告警状态$'),
    width: 130,
    ellipsis: true,
    render: (status: any) => {
      return (
        <Status
          status={status}
          label={AlarmDeviceStatusMap.get(status) ?? '--'}
          statusStyleMap={{
            grey: ['ALARMEND'],
            red: ['ALARMING'],
          }}
        />
      )
    },
  },
  {
    key: 'alarmContent',
    title: t('$告警详情$'),
    ellipsis: true,
  },
  {
    key: 'alarmPushStatus',
    title: t('$告警推送状态$'),
    ellipsis: true,
    width: 160,
    render: (status: any) => {
      return (
        <Status
          status={status}
          label={AlarmPushStatusMap.get(status) ?? '--'}
          statusStyleMap={{
            grey: ['ALARM_PAUSE'],
            green: ['ALARM_PUSHING'],
          }}
        />
      )
    },
  },
]
export const basicInfo = [
  {
    label: t('$告警设备名称$'),
    value: 'deviceName',
  },
  {
    label: t('$设备ID$'),
    value: 'deviceNumber',
  },
  {
    label: t('$系统ID$'),
    value: 'did',
  },
  {
    label: t('$项目类型$'),
    value: 'projectCode',
  },
  {
    label: t('$产品$'),
    value: 'productName',
  },
  {
    label: t('$告警时间$'),
    value: 'alarmTime',
  },
  {
    label: t('$告警恢复时间$'),
    value: 'recoveryTime',
  },
  {
    label: t('$告警等级$'),
    value: 'alarmLevel',
  },
  {
    label: t('$触发规则$'),
    value: 'alarmName',
  },
  {
    label: t('$告警状态$'),
    value: 'alarmStatus',
  },
  {
    label: t('$告警恢复$'),
    value: 'recoveryType',
  },
  {
    label: t('$告警推送状态$'),
    value: 'alarmPushStatus',
  },
  {
    label: t('$告警详情$'),
    value: 'alarmContent',
  },
]
