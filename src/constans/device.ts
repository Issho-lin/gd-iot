/*
 * @Author: liuyue
 * @Date: 2024-12-25 09:29:28
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:20:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { generateMapToOptions } from '@/utils/tools'

/**
 * 设备状态
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'constans'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'constans',
  })
}
export enum DeviceStatus {
  /** 未激活 */
  INIT = 'INIT',
  /** 在线 */
  ONLINE = 'ONLINE',
  /** 离线 */
  OFFLINE = 'OFFLINE',
}
export const DeviceStatusMap = new Map([
  [DeviceStatus.INIT, t('$未激活$')],
  [DeviceStatus.ONLINE, t('$在线$')],
  [DeviceStatus.OFFLINE, t('$离线$')],
])
export const DeviceStatusColorMap = new Map([
  [DeviceStatus.OFFLINE, 'grey'],
  [DeviceStatus.ONLINE, 'green'],
  [DeviceStatus.INIT, 'blue'],
])
/**
 * 物模型发布状态下拉选择
 */
export const DeviceStatusOpt = generateMapToOptions(DeviceStatusMap)
