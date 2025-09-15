/*
 * @Author:  liuyue
 * @Date: 2023-08-08 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2025-02-13 15:59:31
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Select, Switch } from 'antd'
import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import PointStatus from '@/components/status/point'

type i18nKey = i18nKeys<'videoCenter'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'videoCenter',
  })
}
export const transportOption = [
  {
    label: 'UDP',
    value: 'UDP',
  },
  {
    label: t('$TCP主动模式$'),
    value: 'TCP-ACTIVE',
  },
  {
    label: t('$TCP被动模式$'),
    value: 'TCP-PASSIVE',
  },
]
export const streamIdentificationOption = [
  {
    label: t('$stream:0 (主码流) $'),
    value: 'stream:0',
  },
  {
    label: t('$stream:1 (子码流) $'),
    value: 'stream:1',
  },
  {
    label: t('$streamnumber:0 (主码流-2022) $'),
    value: 'streamnumber:0',
  },
  {
    label: t('$streamnumber:1 (子码流-2022) $'),
    value: 'streamnumber:1',
  },
  {
    label: t('$streamprofile:0 (主码流-大华) $'),
    value: 'streamprofile:0',
  },
  {
    label: t('$streamprofile:1 (子码流-大华) $'),
    value: 'streamprofile:1',
  },
  {
    label: t('$streamMode:main (主码流-水星+TP-LINK) $'),
    value: 'streamMode:main',
  },
  {
    label: t('$streamMode:sub (子码流-水星+TP-LINK) $'),
    value: 'streamMode:sub',
  },
]
export const statusOption = [
  {
    label: t('$全部$'),
    value: -1,
  },
  {
    label: t('$在线$'),
    value: true,
  },
  {
    label: t('$离线$'),
    value: false,
  },
]
export const channelTypeOption = [
  {
    label: t('$全部$'),
    value: -1,
  },
  {
    label: t('$子目录$'),
    value: true,
  },
  {
    label: t('$设备$'),
    value: false,
  },
]
export const ptzTypeOption = [
  {
    label: t('$未知$'),
    value: 0,
  },
  {
    label: t('$球机$'),
    value: 1,
  },
  {
    label: t('$半球$'),
    value: 2,
  },
  {
    label: t('$固定枪机$'),
    value: 3,
  },
  {
    label: t('$遥控枪机$'),
    value: 4,
  },
]
export const useColumns = (onChangeTransport: any) => {
  return [
    {
      key: 'name',
      title: t('$名称$'),
      ellipsis: true,
    },
    {
      key: 'deviceId',
      title: t('$设备编号$'),
      ellipsis: true,
    },
    {
      key: 'hostAddress',
      title: t('$地址$'),
      ellipsis: true,
    },
    {
      key: 'manufacturer',
      title: t('$厂家$'),
      ellipsis: true,
    },
    {
      key: 'transport',
      title: t('$信令传输模式$'),
      ellipsis: true,
    },
    {
      key: 'streamMode',
      title: t('$流传输模式$'),
      ellipsis: true,
      width: 200,
      render: (text: string, record: any) => {
        return (
          <Select
            options={transportOption}
            value={text}
            onChange={(v) =>
              onChangeTransport({
                deviceId: record.deviceId,
                mode: v,
              })
            }
            style={{
              width: '130px',
            }}
          />
        )
      },
    },
    {
      key: 'channelCount',
      title: t('$通道数$'),
      width: 80,
      ellipsis: true,
    },
    {
      key: 'onLine',
      title: t('$状态$'),
      width: 80,
      ellipsis: true,
      render: (text: string) => (
        <PointStatus color={!!text ? 'green' : 'grey'} label={!!text ? t('$在线$') : t('$离线$')} />
      ),
    },
    {
      key: 'keepaliveTime',
      title: t('$最近心跳$'),
      ellipsis: true,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      key: 'registerTime',
      title: t('$最近注册$'),
      ellipsis: true,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
  ]
}
export const useChannelColumns = (onChangeTransport: any, onCheck: any, id: any) => {
  return [
    {
      key: 'deviceId',
      title: t('$通道编号$'),
      ellipsis: true,
    },
    {
      key: 'id',
      title: t('$设备编号$'),
      ellipsis: true,
      render: () => id,
    },
    {
      key: 'name',
      title: t('$通道名称$'),
      ellipsis: true,
    },
    // {
    //   key: '4',
    //   title: '快照',
    //   ellipsis: true,
    // },
    {
      key: 'subCount',
      title: t('$子节点数$'),
      ellipsis: true,
      width: 100,
    },
    {
      key: 'manufacturer',
      title: t('$厂家$'),
      ellipsis: true,
    },
    {
      key: 'longitude',
      title: t('$位置信息$'),
      ellipsis: true,
      render: (text: string | number, record: any) =>
        (!text && !record.latitude) || (text === 0 && record.latitude === 0)
          ? '--'
          : text + ',' + record.latitude,
    },
    {
      key: 'ptzType',
      title: t('$云台类型$'),
      ellipsis: true,
      render: (text: number) => ptzTypeOption?.filter((item) => item.value === text)?.[0]?.label,
    },
    {
      key: 'hasAudio',
      title: t('$开启音频$'),
      width: 100,
      ellipsis: true,
      render: (checked: boolean, record: any) => (
        <Switch checked={!!checked} onChange={(v) => onCheck(v, record)} />
      ),
    },
    {
      key: 'streamIdentification',
      title: t('$码流类型$'),
      ellipsis: true,
      width: 300,
      render: (v: string, record: any) => {
        return (
          <Select
            options={streamIdentificationOption}
            value={v}
            onChange={(value) => onChangeTransport(value, record)}
            style={{
              width: '250px',
            }}
          />
        )
      },
    },
    {
      key: 'status',
      title: t('$状态$'),
      width: 100,
      ellipsis: true,
      render: (text: string) => (
        <PointStatus
          color={text === 'ON' ? 'green' : 'grey'}
          label={text === 'ON' ? t('$在线$') : t('$离线$')}
        />
      ),
    },
  ]
}
