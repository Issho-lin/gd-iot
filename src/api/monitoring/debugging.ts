/*
 * @Author: liuyue
 * @Date: 2023-08-03 09:51:57
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-14 16:59:13
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

/**
 * 查询产品下的设备列表
 * @param params
 * @returns
 */
export const getDeviceListByProductKey = (params: { productKey: string }) => {
  return GET('/core/device/queryDeviceListByProductKey', params)
}

/**
 * 查询设备状态
 * @param params
 * @returns
 */
export const getDeviceStatus = (params: { did: string }) => {
  return GET('/core/device/queryDeviceStatus', params)
}

/**
 * 开启调试
 * @param params
 * @returns
 */

export const startDeviceEmulator = (params: { did: string }) => {
  return GET('/core/remoteDebugging/startDeviceEmulator', params)
}

/**
 * 停止调试
 * @param params
 * @returns
 */

export const stopDeviceEmulator = (params: { did: string }) => {
  return GET('/core/remoteDebugging/stopDeviceEmulator', params)
}

export type postPropertiesParams = {
  did: string
  properties: any[]
}
/**
 * 上报属性
 * @param params
 * @returns
 */
export const postProperties = (params: postPropertiesParams) => {
  return POST('/core/remoteDebugging/postProperties', params)
}

export type postEventParams = {
  did: string
  identifier: string
  outputData: any[]
}
/**
 * 上报事件
 * @param params
 * @returns
 */
export const postEvent = (params: postEventParams) => {
  return POST('/core/remoteDebugging/postEvent', params)
}

export type postPropertiesReplyParams = {
  did: string
  id: string
  code: string
  msg: string
}
/**
 * 上报属性回复
 * @param params
 * @returns
 */
export const postPropertiesReply = (params: postPropertiesReplyParams) => {
  return POST('/core/remoteDebugging/postPropertiesReply', params)
}

export type postServiceReplyParams = {
  did: string
  id: string
  code: string
  msg: string
  identifier: string
  outputData: any[]
}

/**
 * 上报服务调用回复
 * @param params
 * @returns
 */
export const postServiceReply = (params: postServiceReplyParams) => {
  return POST('/core/remoteDebugging/postServiceReply', params)
}

export type setPropertiesParams = {
  did: string
  properties: any
}

/**
 * 设置属性
 * @param params
 * @returns
 */
export const setProperties = (params: setPropertiesParams) => {
  return POST('/core/remoteDebugging/setProperties', params)
}

export type getDeviceReportedParams = {
  did: string
  identifier: string
}

/**
 * 获取属性
 * @param params
 * @returns
 */
export const getDeviceReported = (params: getDeviceReportedParams) => {
  return GET('/engine/deviceShadow/getDeviceReported', params)
}

export type invokeServiceParams = {
  did: string
  identifier: string
  inputData: any[]
}

/**
 * 调用服务
 * @param params
 * @returns
 */
export const invokeService = (params: invokeServiceParams) => {
  return POST('/core/remoteDebugging/invokeService', params)
}
