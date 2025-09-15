/*
 * @Author: liuyue
 * @Date: 2023-12-26 15:49:04
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 11:05:40
 * @Description:
 *
 * Copyright (c) 2024 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import { InvokeStatusColorMap, InvokeStatusMap } from '@/constans/status'
import PointStatus from '@/components/status/point'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
export const _columns = [
  {
    key: 'resId',
    title: t('$菜单ID$'),
    ellipsis: true,
  },
  {
    key: 'resName',
    title: t('$菜单名称$'),
  },
  {
    key: 'sort',
    title: t('$排序$'),
    width: 60,
  },
  {
    key: 'parentId',
    title: t('$上级菜单ID$'),
    ellipsis: true,
  },
  {
    key: 'parentName',
    title: t('$上级菜单名称$'),
  },
  {
    key: 'status',
    title: t('$状态$'),
    render: (v: any) => {
      return <PointStatus color={InvokeStatusColorMap.get(v)} label={InvokeStatusMap.get(v)} />
    },
  },
]
