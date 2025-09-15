/*
 * @Author:  liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-02-04 15:24:05
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Status } from '@components'
import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import { DeviceStatusColorMap, DeviceStatusMap } from '@/constans/device'
import PointStatus from '@/components/status/point'
type i18nKey = i18nKeys<'monitoring'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'monitoring',
  })
}
export const pkgTypeOp = [
  {
    label: t('$整包$'),
    value: 'FULL',
  },
  {
    label: t('$差分$'),
    value: 'DIFF',
  },
]
export const verifyStatusOp = [
  {
    label: t('$无需验证$'),
    value: 'NO_NEED',
  },
  {
    label: t('$待验证$'),
    value: 'WAITING',
  },
  {
    label: t('$验证中$'),
    value: 'IN_VERIFICATION',
  },
  {
    label: t('$验证失败$'),
    value: 'FAILED',
  },
  {
    label: t('$验证超时$'),
    value: 'TIMEOUT',
  },
  {
    label: t('$验证通过$'),
    value: 'PASS',
  },
]
export const upgradeTimeOp = [
  {
    label: t('$立即升级$'),
    value: 'AT_ONCE',
  },
  {
    label: t('$定时升级$'),
    value: 'BY_TIME',
  },
]
export const scopeTypeOp = [
  {
    label: t('$全部升级$'),
    value: 'ALL',
  },
  {
    label: t('$按项目升级$'),
    value: 'PROJECT',
  },
]
export const retryIntervalOp = [
  {
    label: t('$不重试$'),
    value: 'DO_NOT_RETRY',
  },
  {
    label: t('$立即重试$'),
    value: 'AT_ONCE',
  },
  {
    label: t('$10分钟$'),
    value: 'MINUTES_10',
  },
  {
    label: t('$30分钟$'),
    value: 'MINUTES_30',
  },
  {
    label: t('$1小时$'),
    value: 'HOURS_1',
  },
  {
    label: t('$24小时$'),
    value: 'HOURS_24',
  },
]
export const _columns = [
  {
    key: 'name',
    title: t('$升级包名称$'),
    ellipsis: true,
  },
  {
    key: 'pkgType',
    title: t('$升级包类型$'),
    ellipsis: true,
    render: (record: string) => {
      return pkgTypeOp?.filter((item) => item?.value === record)?.[0]?.label
    },
  },
  {
    key: 'version',
    title: t('$升级包版本号$'),
    ellipsis: true,
  },
  {
    key: 'productName',
    title: t('$产品$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$添加时间$'),
    ellipsis: true,
    render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm:ss'),
  },
  {
    key: 'verifyStatus',
    title: t('$升级包状态$'),
    ellipsis: true,
    render: (record: string) => {
      return (
        <Status
          status={record}
          label={verifyStatusOp?.filter((item) => item?.value === record)?.[0]?.label}
          statusStyleMap={{
            grey: ['NO_NEED', 'PASS'],
            red: ['FAILED', 'TIMEOUT'],
            green: ['WAITING', 'IN_VERIFICATION'],
          }}
        />
      )
    },
  },
]
export const basicInfo = [
  {
    label: t('$升级总数$'),
    value: 'totalCount',
  },
  {
    label: t('$已推送$'),
    value: 'pushedCount',
  },
  {
    label: t('$升级中$'),
    value: 'upgradingCount',
  },
  {
    label: t('$升级成功$'),
    value: 'successCount',
  },
  {
    label: t('$升级取消$'),
    value: 'canceledCount',
  },
  {
    label: t('$升级失败$'),
    value: 'failedCount',
  },
]

export const deviceStatusOp = [
  {
    label: t('$待推送$'),
    value: 'WAITING_PUSH',
  },
  {
    label: t('$已推送$'),
    value: 'PUSHED',
  },
  {
    label: t('$升级中$'),
    value: 'UPGRADING',
  },
  {
    label: t('$升级失败$'),
    value: 'FAILED',
  },
  {
    label: t('$升级成功$'),
    value: 'SUCCESS',
  },
  {
    label: t('$已取消$'),
    value: 'CANCELED',
  },
]
export const _detailDevicecolumns = [
  {
    key: 'deviceNumber',
    title: t('$设备ID$'),
    ellipsis: true,
  },
  {
    key: 'deviceName',
    title: t('$设备名称$'),
    ellipsis: true,
  },
  {
    key: 'productName',
    title: t('$产品名称$'),
    ellipsis: true,
  },
  {
    key: 'onlineStatus',
    title: t('$在线状态$'),
    ellipsis: true,
    render: (text: string) => {
      return DeviceStatusMap.get(text) ? (
        <PointStatus color={DeviceStatusColorMap.get(text)} label={DeviceStatusMap.get(text)} />
      ) : (
        '--'
      )
    },
  },
  {
    key: 'planId',
    title: t('$升级批次Id$'),
    ellipsis: true,
  },
  {
    key: 'status',
    title: t('$升级状态$'),
    ellipsis: true,
    render: (text: string) => {
      return (
        <Status
          status={text}
          label={deviceStatusOp.find((item) => item.value === text)?.label}
          statusStyleMap={{
            grey: ['SUCCESS', 'CANCELED'],
            green: ['WAITING_PUSH', 'UPGRADING', 'PUSHED'],
            red: ['FAILED'],
          }}
        />
      )
    },
  },
  {
    key: 'step',
    title: t('$升级进度$'),
    ellipsis: true,
    render: (step: number, record: any) =>
      !!step ? (step >= 0 ? step + '%' : t('$升级出错：$') + record?.stepDesc) : '--',
  },
  {
    key: 'version',
    title: t('$当前版本号$'),
    ellipsis: true,
  },
  {
    key: 'updateTime',
    title: t('$更新时间$'),
    ellipsis: true,
    render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
  },
]
export const planStatusOp = [
  {
    label: t('$待升级$'),
    value: 'WAITING',
  },
  {
    label: t('$升级中$'),
    value: 'UPGRADING',
  },
  {
    label: t('$已结束$'),
    value: 'END',
  },
  {
    label: t('$已取消$'),
    value: 'CANCELED',
  },
]
export const _detailBatchcolumns = [
  {
    key: 'planId',
    title: t('$批次Id$'),
    ellipsis: true,
  },
  {
    key: 'planStrategyType',
    title: t('$升级策略$'),
    ellipsis: true,
    render: (text: string) => {
      return text === 'STATIC' ? t('$静态升级$') : t('$动态升级$')
    },
  },
  {
    key: 'planStatus',
    title: t('$升级状态$'),
    ellipsis: true,
    render: (text: string) => {
      return (
        <Status
          status={text}
          label={planStatusOp.find((item) => item.value === text)?.label}
          statusStyleMap={{
            grey: ['END', 'CANCELED'],
            green: ['WAITING', 'UPGRADING'],
          }}
        />
      )
    },
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
  },
]
export const batchInfo = [
  {
    label: t('$批次Id$'),
    value: 'planId',
  },
  {
    label: t('$产品$'),
    value: 'productName',
  },
  {
    label: t('$升级包版本$'),
    value: 'pkgVersion',
  },
  {
    label: t('$待升级版本$'),
    value: 'oldVersion',
  },
  {
    label: t('$升级方式$'),
    value: 'scopeType',
  },
  {
    label: t('$升级策略$'),
    value: 'planStrategyType',
  },
  {
    label: t('$升级时间$'),
    value: 'upgradeTimeType',
  },
  {
    label: t('$升级开始时间$'),
    value: 'upgradeStartTime',
  },
  {
    label: t('$升级结束时间$'),
    value: 'upgradeStopTime',
  },
  {
    label: t('$升级包推送速率$'),
    value: 'pushFreq',
  },
  {
    label: t('$升级失败重试间隔$'),
    value: 'retryInterval',
  },
  {
    label: t('$重试次数$'),
    value: 'maxRetryNumber',
  },
  {
    label: t('$设备超时时间$'),
    value: 'deviceTimeout',
  },
  {
    label: t('$是否覆盖设备之前的升级$'),
    value: 'coverPrePlan',
  },
  {
    label: t('$是否仅对新上报版本的设备生效$'),
    value: 'onlyForNewUploadVersion',
  },
]
export const packageInfo = [
  {
    label: t('$升级包名称$'),
    value: 'name',
  },
  {
    label: t('$产品$'),
    value: 'productName',
  },
  {
    label: t('$升级包类型$'),
    value: 'pkgType',
  },
  {
    label: t('$升级包版本号$'),
    value: 'version',
  },
  {
    label: t('$签名算法$'),
    value: 'signType',
  },
  {
    label: t('$升级包是否需要平台验证$'),
    value: 'requireVerify',
  },
  {
    label: t('$升级包下载$'),
    value: 'pkgUrl',
  },
  {
    label: t('$创建时间$'),
    value: 'createTime',
  },
  {
    label: t('$升级包描述$'),
    value: 'pkgDesc',
  },
]
