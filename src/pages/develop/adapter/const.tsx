/*
 * @Author: liuyue
 * @Date: 2023-09-08 17:53:12
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-15 09:28:35
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
/*
 * @Author:  liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-11 12:02:46
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import dayjs from 'dayjs'
import AdapterStatusTd from '@/components/status/adapterStatus'
import { AdapterStatusMap } from '@/constans/develop'
import { Icon, TdWithCopy } from '@components'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'develop'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'develop',
  })
}
export const associationColumns = [
  {
    key: 'adapterTypeName',
    title: t('$适配器类型$'),
    ellipsis: true,
  },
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
    key: 'isAdapter',
    title: t('$是否创建实例$'),
    ellipsis: true,
    render: (v: string) => (!!v ? t('$是$') : t('$否$')),
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
]
export const useDeviceColumns = (adapterTypeOp: any, onShowSecret: any) => {
  return [
    {
      key: 'deviceNumber',
      title: t('$设备ID$'),
      ellipsis: true,
    },
    {
      key: 'did',
      title: t('$系统ID$'),
      ellipsis: true,
    },
    {
      key: 'deviceSecret',
      title: t('$设备秘钥$'),
      width: 340,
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
              &nbsp; {record?.secretShow ? text || '--' : text?.replace(/./g, '*') || '--'}
            </span>
          </TdWithCopy>
        )
      },
    },
    {
      key: 'productKey',
      title: t('$产品编码$'),
      ellipsis: true,
    },
    {
      key: 'adapterType',
      title: t('$适配器类型$'),
      ellipsis: true,
      render: (v: any) =>
        adapterTypeOp?.filter((item: any) => item?.value === v)?.[0]?.label || '--',
    },
    {
      key: 'adapterStatus',
      title: t('$适配器状态$'),
      ellipsis: true,
      render: (status: any) => {
        return status ? (
          <AdapterStatusTd status={status} label={AdapterStatusMap.get(status) ?? ''} />
        ) : (
          '--'
        )
      },
    },
    {
      key: 'productName',
      title: t('$产品名称$'),
      ellipsis: true,
    },
    {
      key: 'createTime',
      title: t('$创建时间$'),
      ellipsis: true,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
    },
  ]
}
