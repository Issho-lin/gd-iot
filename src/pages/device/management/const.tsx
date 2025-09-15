/*
 * @Author:  liuyue
 * @Date: 2023-05-15 14:56:44
 * @LastEditors: linqibin
 * @LastEditTime: 2025-04-14 14:05:15
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import PointStatus from '@/components/status/point'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import { DeviceStatusColorMap, DeviceStatusMap } from '@/constans/device'
type i18nKey = i18nKeys<'device'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'device',
  })
}
export const _columns = [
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
    key: 'productName',
    title: t('$产品$'),
    ellipsis: true,
  },
  {
    key: 'did',
    title: t('$系统ID$'),
    ellipsis: true,
  },
  // {
  //   key: 'projectName',
  //   title: t('$所属项目$'),
  //   ellipsis: true,
  // },
  {
    key: 'onlineStatus',
    title: t('$在线状态$'),
    ellipsis: true,
    render: (text: any) => {
      return DeviceStatusMap.get(text) ? (
        <PointStatus color={DeviceStatusColorMap.get(text)} label={DeviceStatusMap.get(text)} />
      ) : (
        '--'
      )
    },
  },
  // {
  //   key: 'tags',
  //   title: t('$标签$'),
  //   ellipsis: true,
  //   render: (text: any) => {
  //     return text?.map((item: any) => item.tagName).join(',')
  //   },
  // },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
  // {
  //   key: 'deviceDesc',
  //   title: t('$说明$'),
  //   ellipsis: true,
  // },
  // {
  //   key: 'nodeType',
  //   title: t('$节点类型$'),
  //   ellipsis: true,
  //   render: (text: ProductNodeType) => {
  //     return ProductNodeTypeMap.get(text) ?? '--'
  //   },
  // },
  // {
  //   key: 'parentName',
  //   title: t('$绑定网关$'),
  //   ellipsis: true,
  // },
]
