/*
 * @Author: liuyue
 * @Date: 2023-07-15 00:41:16
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-18 15:06:08
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET } from '@/api/request'

export const getStatisticalSummary = (param: { projectCode?: any }) => {
  return GET('/core/statistical/getStatisticalSummary', param)
}

export type echartParams = {
  timeDimension: string //查询当天:HOUR 当月:DAY 当年:MONTH
  projectCode?: string
}

/**
 * 查询数据传输报表
 * @param params
 * @returns
 */
export const getTransmissionStatistical = (params: echartParams) => {
  return GET('/core/statistical/getTransmissionStatistical', params)
}

/**
 * 查询告警数报表
 * @param params
 * @returns
 */
export const getAlarmStatistical = (params: echartParams) => {
  return GET('/core/statistical/getAlarmStatistical', params)
}

/**
 * 查询规则活跃数报表
 * @param params
 * @returns
 */
export const getRuleActivityStatistical = (params: echartParams) => {
  return GET('/core/statistical/getRuleActivityStatistical', params)
}

/**
 * 查询推送应用消息量报表
 * @param params
 * @returns
 */
export const getServerMessageStatistical = (params: echartParams) => {
  return GET('/core/statistical/getServerMessageStatistical', params)
}

/**
 * 查询数据存储量报表
 * @param params
 * @returns
 */
export const getStorageStatistica = (params: echartParams) => {
  return GET('/core/statistical/getStorageStatistical', params)
}

export type showParams = {
  projectCode?: string
}

export const getStatisticalOverview = (param: showParams) => {
  return GET('/core/statistical/getStatisticalOverview', param)
}

/**
 * 查询设备分类统计报表
 * @param params
 * @returns
 */
export const getDeviceOverview = (params: showParams) => {
  return GET('/core/statistical/getDeviceOverview', params)
}

/**
 * 查询新增设备趋势
 * @param params
 * @returns
 */
export const getDeviceCreatedOverview = (params: showParams) => {
  return GET('/core/statistical/getDeviceCreatedOverview', params)
}

/**
 * 查询设备在线率
 * @param params
 * @returns
 */
export const getDeviceOnlineRateOverview = (params: showParams) => {
  return GET('/core/statistical/getDeviceOnlineRateOverview', params)
}

/**
 * 查询设备运营情况
 * @param params
 * @returns
 */
export const getDeviceOperationsOverview = (params: showParams) => {
  return GET('/core/statistical/getDeviceOperationsOverview', params)
}

/**
 * 查询设备告警趋势
 * @param params
 * @returns
 */
export const getDeviceAlarmOverview = (params: showParams) => {
  return GET('/core/statistical/getDeviceAlarmOverview', params)
}

/**
 * 查询规则执行趋势
 * @param params
 * @returns
 */
export const getRuleExecuteOverview = (params: showParams) => {
  return GET('/core/statistical/getRuleExecuteOverview', params)
}
