/*
 * @Author:  liuyue
 * @Date: 2023-07-27 9:14:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-06-21 09:59:45
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Icon, TdWithCopy } from '@components'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'engine'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'engine',
  })
}
export const typeOptions = [
  {
    value: 'AMQP',
    label: 'AMQP',
  },
  {
    value: 'Kafka',
    label: 'Kafka',
  },
  {
    value: 'RocketMQ',
    label: 'RocketMQ',
  },
  {
    value: 'MQTT',
    label: 'MQTT',
  },
  {
    value: 'Http',
    label: 'Http',
  },
  {
    value: 'Pulsar',
    label: 'Pulsar',
  },
]
export const AcksOptions = [
  {
    value: 'all',
    label: 'all',
  },
  {
    value: '0',
    label: '0',
  },
  {
    value: '1',
    label: '1',
  },
]
export const encryptionModeOptions = [
  {
    value: 'AMQP',
    label: 'AMQP',
  },
  {
    value: 'Kafka',
    label: 'Kafka',
  },
  {
    value: 'RocketMQ',
    label: 'RocketMQ',
  },
  {
    value: 'Http',
    label: 'Http',
  },
]
export const methodOp = [
  {
    value: 'POST',
    label: 'POST',
  },
]
export const contentTypeOp = [
  {
    value: 'application/json',
    label: 'application/json;charset=UTF-8',
  },
]
export const useColumns = (onShowSecret: any) => {
  return [
    {
      key: 'pubProtocol',
      title: t('$订阅类型$'),
      ellipsis: true,
    },
    {
      key: 'appName',
      title: t('$应用名称$'),
      ellipsis: true,
    },
    {
      key: 'param',
      title: t('$账号$'),
      ellipsis: true,
      render: (text: any) => {
        return text?.username
      },
    },
    {
      key: 'param',
      title: t('$密码$'),
      ellipsis: true,
      render: (text: any, record: any) => {
        return (
          <TdWithCopy padding={0}>
            <span
              style={{
                cursor: 'pointer',
                display: 'flex',
              }}
              onClick={() => onShowSecret(record)}
            >
              {!record?.secretShow && <Icon name="showEye" size={13} color="#579cf9" />}
              {record?.secretShow && <Icon name="hideEye" size={14} color="#579cf9" />}
              &nbsp;{' '}
              {record?.secretShow
                ? text?.password || '--'
                : text?.password?.replace(/./g, '*') || '--'}
            </span>
          </TdWithCopy>
        )
      },
    },
    {
      key: 'param',
      title: t('$地址$'),
      ellipsis: true,
      render: (text: any) => {
        return text?.host
      },
    },
    {
      key: 'param',
      title: 'vhost',
      ellipsis: true,
      render: (text: any) => {
        return text?.vhost
      },
    },
  ]
}
