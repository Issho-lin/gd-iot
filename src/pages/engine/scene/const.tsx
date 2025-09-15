/*
 * @Author: linqibin
 * @Date: 2023-05-17 14:48:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-28 09:13:17
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { DataType } from '@/constans/model'
import type { ActiveStatus } from '@/constans/status'
import { ActiveStatusMap } from '@/constans/status'
import { RunningStatusTd } from '@components'
import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'engine'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'engine',
  })
}
export const _columns = [
  {
    key: 'ruleName',
    title: t('$场景联动规则名称$'),
  },
  {
    key: 'isEdit',
    title: t('$来源$'),
    render: (isEdit: boolean) => {
      return isEdit ? t('$自建$') : t('$智慧空间操作系统$')
    },
  },
  {
    key: 'ruleStatus',
    title: t('$启用状态$'),
    render: (status: ActiveStatus) => {
      return <RunningStatusTd status={status} label={ActiveStatusMap.get(status) ?? ''} />
    },
  },
  {
    key: 'ruleDesc',
    title: t('$说明$'),
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
]
export const SERVICE_INPUT_PARAM_TYPE = new Set([
  DataType.INT,
  DataType.FLOAT,
  DataType.DOUBLE,
  DataType.BOOL,
  DataType.ENUM,
])
