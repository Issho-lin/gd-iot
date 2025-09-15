/*
 * @Author: linqibin
 * @Date: 2023-05-17 11:44:32
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 11:11:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { generateMapToOptions } from '@/utils/tools'

/**
 * 告警等级枚举
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'constans'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'constans',
  })
}
export enum AlarmLevel {
  /** 危险 */
  DANGER = 'DANGER',
  /** 重要 */
  MAJOR = 'MAJOR',
  /** 次要 */
  MINOR = 'MINOR',
  /** 警告 */
  WARN = 'WARN',
  /** 不确定 */
  UNSURE = 'UNSURE',
}
/**
 * 告警等级表
 */
export const AlarmLevelMap = new Map([
  [AlarmLevel.DANGER, t('$危险$')],
  [AlarmLevel.MAJOR, t('$重要$')],
  [AlarmLevel.MINOR, t('$次要$')],
  [AlarmLevel.WARN, t('$警告$')],
  [AlarmLevel.UNSURE, t('$不确定$')],
])

export const AlarmLevelColorMap = new Map([
  [AlarmLevel.DANGER, 'red'],
  [AlarmLevel.MAJOR, 'yellow'],
  [AlarmLevel.MINOR, 'green'],
  [AlarmLevel.WARN, 'orange'],
  [AlarmLevel.UNSURE, 'purple'],
])

/**
 * 告警等级下拉选择
 */
export const AlarmLevelOpt = generateMapToOptions(AlarmLevelMap)

/**
 * 告警启用规则状态
 */
export enum AlarmStatus {
  /** 从不 */
  NEVER = 'NEVER',
  /** 一直 */
  ALWAYS = 'ALWAYS',
  /** 自定义 */
  CUSTOMIZE = 'CUSTOMIZE',
}
/**
 * 告警启用规则状态码表
 */
export const AlarmStatusMap = new Map([
  [AlarmStatus.NEVER, t('$从不$')],
  [AlarmStatus.ALWAYS, t('$一直$')],
  [AlarmStatus.CUSTOMIZE, t('$自定义$')],
])
/**
 * 告警启用规则状态下拉选择
 */
export const AlarmStatusOpt = generateMapToOptions(AlarmStatusMap)

/**
 * 告警状态表
 */
export const AlarmDeviceStatusMap = new Map([
  ['ALARMING', t('$告警中$')],
  ['ALARMEND', t('$告警结束$')],
])

export const AlarmDeviceStatusColorMap = new Map([
  ['ALARMING', 'red'],
  ['ALARMEND', 'grey'],
])

/**
 * 告警推送状态枚举
 */
export enum AlarmPushStatus {
  /** 持续推送 */
  ALARM_PUSHING = 'ALARM_PUSHING',
  /** 暂停推送 */
  ALARM_PAUSE = 'ALARM_PAUSE',
}
/**
 * 告警等级表
 */
export const AlarmPushStatusMap = new Map([
  [AlarmPushStatus.ALARM_PUSHING, t('$持续推送$')],
  [AlarmPushStatus.ALARM_PAUSE, t('$暂停推送$')],
])

export const AlarmPushStatusColorMap = new Map([
  [AlarmPushStatus.ALARM_PUSHING, 'green'],
  [AlarmPushStatus.ALARM_PAUSE, 'grey'],
])

/**
 * 告警触发类型
 */
export enum AlarmTriggerType {
  /** 属性触发  */
  PROPERTY_TRIGGER = 'PROPERTY_TRIGGER',
  /** 下线触发 */
  STATUS_TRIGGER = 'OFF',
  /** 事件触发 */
  EVENT_TRIGGER = 'EVENT_TRIGGER',
}
/**
 * 告警触发类型码表
 */
export const AlarmTriggerTypeMap = new Map([
  [AlarmTriggerType.PROPERTY_TRIGGER, t('$属性触发$')],
  [AlarmTriggerType.STATUS_TRIGGER, t('$下线触发$')],
  [AlarmTriggerType.EVENT_TRIGGER, t('$事件触发$')],
])
/**
 * 告警触发类型下拉选择
 */
export const AlarmTriggerTypeOpt = generateMapToOptions(AlarmTriggerTypeMap)
