/*
 * @Author:  liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-08 18:24:07
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { TagTypeMap } from '@/constans/tag'
import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'device'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'device',
  })
}
export const _columns = [
  {
    key: 'tagName',
    title: t('$标签名称$'),
    ellipsis: true,
  },
  {
    key: 'tagType',
    title: t('$标签类型$'),
    ellipsis: true,
    render: (text: string) => {
      return TagTypeMap.get(text) ?? '--'
    },
  },
  {
    key: 'tagRelationCount',
    title: t('$标签关联数量$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
  {
    key: 'tagDesc',
    title: t('$说明$'),
    ellipsis: true,
  },
]
export const basicInfo = [
  {
    label: t('$标签名称$'),
    value: 'tagName',
  },
  {
    label: t('$标签类型$'),
    value: 'tagType',
  },
  {
    label: t('$创建时间$'),
    value: 'createTime',
  },
  {
    label: t('$修改时间$'),
    value: 'updateTime',
  },
  {
    label: t('$说明$'),
    value: 'tagDesc',
  },
]
export const _detailDevicecolumns = [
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
    key: 'did',
    title: t('$系统ID$'),
    ellipsis: true,
  },
  {
    key: 'productName',
    title: t('$产品$'),
    ellipsis: true,
  },
  {
    key: 'projectName',
    title: t('$所属项目$'),
    ellipsis: true,
  },
]
export const _detailModelcolumns = [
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
]
export const detailMap: any = {
  title: {
    PRODUCT: t('$标签产品管理$'),
    DEVICE: t('$标签设备管理$'),
  },
  add: {
    PRODUCT: t('$关联产品$'),
    DEVICE: t('$关联设备$'),
  },
  input: {
    PRODUCT: t('$输入产品名称/产品编码$'),
    DEVICE: t('$请输入设备名称/设备ID/系统ID$'),
  },
  colums: {
    PRODUCT: _detailModelcolumns,
    DEVICE: _detailDevicecolumns,
  },
}
