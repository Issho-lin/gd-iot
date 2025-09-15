/*
 * @Author:  liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-08 18:29:26
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'engine'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'engine',
  })
}
export const subTypeOptions = [
  {
    label: t('$设备上报消息$'),
    value: 'Data',
  },
  {
    label: t('$设备状态变化通知$'),
    value: 'Status',
  },
  {
    label: t('$设备生命周期变更$'),
    value: 'Lifecycle',
  },
  {
    label: t('$设备告警数据$'),
    value: 'Alarm',
  },
]

// export const appOptions = [
//   {
//     value: 'gemdale_app_aiot',
//     label: '智慧空间操作系统',
//   },
//   {
//     value: 'test-app',
//     label: '测试应用',
//   },
// ]

export const _columns = [
  {
    key: 'productName',
    title: t('$产品名称$'),
    ellipsis: true,
  },
  {
    key: 'productKey',
    title: t('$产品编码$'),
    ellipsis: true,
  },
  {
    key: 'appName',
    title: t('$第三方应用$'),
    ellipsis: true,
  },
  {
    key: 'pubProtocol',
    title: t('$订阅类型$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
]
