/*
 * @Author: liuyue
 * @Date: 2023-11-08 17:41:40
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-16 09:27:08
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
export const debugConf = [
  {
    label: t('$上行指令调试$'),
    value: '1',
    children: [
      {
        label: t('$属性上报$'),
        value: 'postProperties',
        type: 'property',
        hasProperty: true,
        extraFormList: [],
      },
      {
        label: t('$属性回复$'),
        value: 'postPropertiesReply',
        type: 'property',
        hasProperty: false,
        extraFormList: [
          {
            name: 'id',
            label: t('$消息Id$'),
            required: true,
            type: 'string',
            maxLength: 64,
          },
          {
            name: 'code',
            label: t('$消息code$'),
            required: false,
            type: 'string',
            maxLength: 64,
          },
          {
            name: 'msg',
            label: t('$消息msg$'),
            required: false,
            type: 'string',
            maxLength: 64,
          },
        ],
      },
      {
        label: t('$事件上报$'),
        value: 'postEvent',
        type: 'event',
        hasProperty: true,
        extraFormList: [],
      },
      {
        label: t('$服务回复$'),
        value: 'postServiceReply',
        type: 'service',
        hasProperty: true,
        extraFormList: [
          {
            name: 'id',
            label: t('$消息Id$'),
            required: true,
            type: 'string',
            maxLength: 64,
          },
          {
            name: 'code',
            label: t('$消息code$'),
            required: false,
            type: 'string',
            maxLength: 64,
          },
          {
            name: 'msg',
            label: t('$消息msg$'),
            required: false,
            type: 'string',
            maxLength: 64,
          },
        ],
      },
    ],
  },
  {
    label: t('$下行指令调试$'),
    value: '2',
    children: [
      {
        label: t('$属性调用$'),
        value: 'invokeProperties',
        type: 'property',
        hasProperty: true,
        extraFormList: [],
      },
      {
        label: t('$服务调用$'),
        value: 'invokeService',
        type: 'service',
        hasProperty: true,
        extraFormList: [
          {
            name: 'id',
            label: t('$消息Id$'),
            required: true,
            type: 'string',
            maxLength: 64,
          },
        ],
      },
    ],
  },
]
export const useColumn = (openDetaill: any, logTypeOp: any) => {
  return [
    {
      key: 'type',
      title: t('$类型$'),
      ellipsis: true,
      render: (text: string) => {
        return logTypeOp.find((item: { value: string }) => item.value === text)?.label
      },
    },
    {
      key: 'time',
      title: t('$时间$'),
      ellipsis: true,
      render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
    },
    {
      key: 'payload',
      title: t('$内容$'),
      width: 100,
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
  ]
}
