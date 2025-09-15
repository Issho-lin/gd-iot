/*
 * @Author:  liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:51:06
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import { Status } from '@components'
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
export const stateOptions = [
  {
    value: 'ACTIVE',
    label: t('$运行中$'),
  },
  {
    value: 'INACTIVE',
    label: t('$未启用$'),
  },
]
export const _columns = [
  {
    key: 'dataCleanName',
    title: t('$数据清洗规则名称$'),
    ellipsis: true,
  },
  {
    key: 'status',
    title: t('$启用状态$'),
    ellipsis: true,
    render: (text: string) => {
      return (
        <Status
          status={text}
          label={stateOptions?.filter((item) => item?.value === text)?.[0]?.label}
          statusStyleMap={{
            grey: ['ACTIVE'],
            green: ['INACTIVE'],
          }}
        />
      )
    },
  },
  {
    key: 'remark',
    title: t('$说明$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
]
