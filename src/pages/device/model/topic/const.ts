/*
 * @Author:  liuyue
 * @Date: 2023-08-16 16:41:04
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-16 16:41:04
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'device'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'device',
  })
}
export const topicConfigOp = [
  {
    label: 'plugin',
    value: 'plugin',
  },
]
export const _columns = [
  {
    key: 'topic',
    title: 'topic',
    ellipsis: true,
  },
  {
    key: 'productKey',
    title: t('$产品编码$'),
    ellipsis: true,
  },
  {
    key: 'topicMethod',
    title: t('$主题方式$'),
    ellipsis: true,
    render: (text: string) =>
      !!text ? (text === 'subscribe' ? t('$订阅主题$') : t('$发布主题$')) : '--',
  },
  {
    key: 'topicConfig',
    title: t('$主题配置$'),
    ellipsis: true,
  },
  {
    key: 'topicType',
    title: t('$topic类型$'),
    ellipsis: true,
  },
  {
    key: 'productFunction',
    title: t('$产品功能$'),
    ellipsis: true,
  },
  {
    key: 'identify',
    title: t('$事件，服务标识符$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
]
