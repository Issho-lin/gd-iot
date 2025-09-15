/*
 * @Author:  liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:54:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import Status from '@/components/status'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
export const _columns = [
  {
    key: 'thirdAppName',
    title: t('$第三方应用名称$'),
    ellipsis: true,
  },
  {
    key: 'appKey',
    title: 'appKey',
    ellipsis: true,
  },
  {
    key: 'appSecret',
    title: 'appSecret',
    ellipsis: true,
  },
  {
    key: 'orgName',
    title: t('$组织$'),
    ellipsis: true,
  },
  {
    key: 'projectName',
    title: t('$项目$'),
    ellipsis: true,
  },
  {
    key: 'status',
    title: t('$状态$'),
    ellipsis: true,
    render: (status: number) => {
      return (
        <Status
          status={status}
          label={status === 0 ? t('$使用中$') : t('$已冻结$')}
          statusStyleMap={{
            green: [0],
            red: [1],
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
