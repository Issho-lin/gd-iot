/*
 * @Author:  liuyue
 * @Date: 2024-11-26 09:48:02
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 11:27:08
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { InvokeStatusTd, Status } from '@components'
import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import PointStatus from '@/components/status/point'
import { InvokeStatusColorMap, InvokeStatusMap } from '@/constans/status'
type i18nKey = i18nKeys<'license'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'license',
  })
}
export const _columns = [
  {
    key: 'projectCode',
    title: t('$项目编号$'),
    ellipsis: true,
  },
  {
    key: 'projectName',
    title: t('$项目名称$'),
    ellipsis: true,
  },
  {
    key: 'hardwareId',
    title: t('$硬件信息ID$'),
    ellipsis: true,
  },
  {
    key: 'hardwareInfo',
    title: t('$硬件信息内容$'),
    ellipsis: true,
  },
  {
    key: 'signature',
    title: t('$签名$'),
    ellipsis: true,
  },
  {
    key: 'issueDate',
    title: t('$颁发日期$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD'),
  },
  {
    key: 'expireDate',
    title: t('$截止日期$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD'),
  },
  {
    key: 'status',
    title: t('$状态$'),
    ellipsis: true,
    render: (v: any) => {
      return (
        <PointStatus
          color={InvokeStatusColorMap.get(!!v ? 1 : 0)}
          label={InvokeStatusMap.get(!!v ? 1 : 0)}
        />
      )
    },
  },
  {
    key: 'active',
    title: t('$是否失效$'),
    ellipsis: true,
    render: (text: boolean) => (
      <Status
        status={text}
        label={!!text ? t('$正常$') : t('$失效$')}
        statusStyleMap={{
          grey: [false],
          green: [true],
        }}
      />
    ),
  },
]
