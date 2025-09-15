/*
 * @Author:  liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-21 10:41:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'monitoring'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'monitoring',
  })
}
export const useColumn = (openDetaill: any, logTypeOp: any) => {
  return [
    {
      key: 'time',
      title: t('$时间$'),
      ellipsis: true,
      render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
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
      key: 'traceId',
      title: 'TraceID',
      ellipsis: true,
    },
    {
      key: 'messageId',
      title: 'MessageID',
      ellipsis: true,
    },
    {
      key: 'payload',
      title: t('$消息内容$'),
      ellipsis: true,
      render: (_text: any, record: any) => {
        return (
          <div
            style={{
              color: '#1890ff',
              cursor: 'pointer',
            }}
            onClick={() => {
              openDetaill(record)
            }}
          >
            {t('$查看$')}
          </div>
        )
      },
    },
    {
      key: 'type',
      title: t('$业务类型$'),
      ellipsis: true,
      render: (text: string) => {
        return logTypeOp.find((item: { value: string }) => item.value === text)?.label
      },
    },
    {
      key: 'code',
      title: t('$消息状态$'),
      ellipsis: true,
      render: (text: number) => {
        return text === 200 ? t('$成功$') : t('$失败$')
      },
    },
  ]
}
