/*
 * @Author: linqibin
 * @Date: 2023-05-17 10:57:04
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-21 15:03:15
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'
import type { AlarmLevel, AlarmStatus, AlarmTriggerType } from '@/constans/alarm'
import type { ConditionType, TimeRangeType } from '@/constans/engine'

export type ReqAlarmConfPage = Page & {
  productKey?: number
  searchKey?: string
}

export type ResAlarmConfig = {
  id: number
  code: string
  productKey: string
  productName: string
  configName: string
  configDesc: string
  tenantId: number
  createTime: string
  createUser: string
  updateTime: string
  updateUser: string
  isEdit: boolean
  alarmStrategy: string
}
/**
 * 获取告警配置列表--分页
 * @param params
 * @returns
 */
export const getAlarmConfigPages = (params: ReqAlarmConfPage) => {
  return GET<{
    total: number
    data: ResAlarmConfig[]
  }>('/engine/alarmConfig/page', params)
}

export type ReqAddAlarmConf = {
  productKey?: string
  configName: string
  configDesc?: string
}
/**
 * 新增告警配置
 * @param params
 * @returns
 */
export const addAlarmConfig = (params: ReqAddAlarmConf) => {
  return POST('/engine/alarmConfig/add', params)
}

export type ReqUpdateAlarmConf = ReqAddAlarmConf & {
  id: number
}
/**
 * 编辑告警配置
 * @param params
 * @returns
 */
export const updateAlarmConfig = (params: ReqUpdateAlarmConf) => {
  return POST('/engine/alarmConfig/modify', params)
}

/**
 * 查看告警配置
 * @param params
 * @returns
 */
export const getAlarmConfigDetail = (params: { id: number }) => {
  return GET<ResAlarmConfig>('/engine/alarmConfig/detail', params)
}

/**
 * 删除告警配置
 * @param params
 * @returns
 */
export const deleteAlarmConfig = (params: { id: number }) => {
  return POST('/engine/alarmConfig/delete', params)
}

export type ReqAlarmRulePage = Page & {
  alarmConfigId: number
}
export type ResAlarmRule = {
  id: number
  code: string
  ruleId: number
  alarmName: string
  alarmConfigId: number
  productKey: string
  productName: string
  alarmLevel: string
  alarmStatus: string
  deviceNumber: string
  did: string
  propertyIdentifier: string
  identifierName?: string
  operator: string
  value: string
  tenantId: number
  createTime: string
  createUser: string
  updateTime: string
  updateUser: string
  ruleStatus: string
  timeData: string
  alarmTriggerType: `${AlarmTriggerType}`
  projectCode: string
  alarmStrategy: string
  conditions: {
    timeRange: {
      type: `${TimeRangeType}`
      date: string
      startTime: string
      endTime: string
    }
  }[]
  recoverRule: string
  recoverStrategy: string
  recoverValue: string
}
/**
 * 获取告警规则列表--分页
 * @param params
 * @returns
 */
export const getAlarmRulePages = (params: ReqAlarmRulePage) => {
  return GET<{
    total: number
    data: ResAlarmRule[]
  }>('/engine/alarm/page', params)
}

export type ReqAlarmRuleForm = {
  alarmName: string
  alarmLevel: `${AlarmLevel}`
  productKey: string
  deviceNumber: string
  did: string
  propertyIdentifier: string
  identifierName: string
  operator: string
  value: string
  valueName: string
  alarmStatus: `${AlarmStatus}`
  conditions?: {
    type: `${ConditionType}`
    timeRange: {
      /** 格式：HH:mm:ss */
      startTime: string
      /** 格式：HH:mm:ss */
      endTime: string
      type: `${TimeRangeType}`
      /** 英文逗号分割 */
      date: string
    }
  }[]
}

export type ReqAddAlarmRule = ReqAlarmRuleForm & {
  alarmConfigId: number
}
/**
 * 新增告警规则
 * @param params
 * @returns
 */
export const addAlarmRule = (params: ReqAddAlarmRule) => {
  return POST('/engine/alarm/add', params)
}

export type ReqEditAlarmRule = ReqAlarmRuleForm & {
  id: number
}
/**
 * 编辑告警规则
 * @param params
 * @returns
 */
export const editAlarmRule = (params: ReqEditAlarmRule) => {
  return POST('/engine/alarm/modify', params)
}

/**
 * 删除告警规则
 * @param params
 * @returns
 */
export const deleteAlarmRule = (params: { id: number }) => {
  return POST('/engine/alarm/delete', params)
}

export type ReqUpdateStrategy = {
  ruleId: number
  strategy: string
}
/**
 * 切换告警策略
 * @param params
 * @returns
 */
export const updateStrategy = (params: ReqUpdateStrategy) => {
  return POST('/engine/alarm/updateStrategy', params)
}
