/*
 * @Author: liuyue
 * @Date: 2023-05-22 10:37:22
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-18 16:51:33
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { DELETE, GET, POST } from '@/api/request'

export type DevicePageParam = Page & {
  productKey?: string
  queryParam?: string
  orders?: string
  projectCode?: string
}

export type DevicePageData = {
  id: number
  deviceName: string
  deviceNumber: number
  productKey: number
  productName: string
  did: number
  deviceTag: string
  createTime: string
  deviceDesc: string
  projectName: string
  nodeType: string
  parentName: string
}
/**
 * 获取设备列表列表--分页
 * @param params
 * @returns
 */
export const getDevicePage = (params: DevicePageParam) => {
  return GET<{
    total: number
    data: DevicePageData[]
  }>('/core/device/page', params)
}

export const gateWayPage = (params: DevicePageParam) => {
  return GET<{
    total: number
    data: DevicePageData[]
  }>('/core/device/gateWayPage', params)
}

export type AddOrUpdataDevicePageParam = {
  deviceName: string
  deviceNumber: string
  productKey: string
  productName: string
  nodeType: string
  parentDid?: number
  parentName?: string
  deviceTag?: string
  deviceDesc?: string
}
/**
 * 新增或者修改设备
 * @param params
 * @returns
 */
export const addOrUpdataDevicePage = (params: AddOrUpdataDevicePageParam) => {
  return POST('/core/device/addOrUpdate', params)
}

export type ReqAddDevice = {
  deviceName: string
  deviceNumber: string
  productKey: string
  productName: string
  nodeType: string
  parentDid?: number
  parentName?: string
  deviceTag?: string
  deviceDesc?: string
  projectCode: string
  projectName: string
}
/**
 * 新增设备
 * @param params
 * @returns
 */
export const addDevice = (params: ReqAddDevice) => {
  return POST('/core/device/add', params)
}

/**
 * 编辑设备
 * @param params
 * @returns
 */
export const updateDevice = (params: ReqAddDevice) => {
  return POST('/core/device/update', params)
}

/**
 * 删除设备
 * @param params
 * @returns
 */
export const deleteDevicePage = (params: { did: number }) => {
  return POST('/core/device/deleteDevice', params)
}

/**
 * 批量删除设备
 * @param params
 * @returns
 */
export const batchDeleteDevice = (params: string[]) => {
  return POST('/core/device/batchDeleteDevice', params)
}

export type ProductData = {
  productKey: number
  productName: string
}

/**
 * 获取物模型列表--下拉选项
 * @param params
 * @returns
 */

export const getProductPage = (params: { productStatus?: string }) => {
  return GET<ProductData[]>('/core/product/getProductList', params)
}

export type wayData = {
  did: number
  deviceName: string
}

/**
 * 获取网关设备列表--下拉选项
 * @param params
 * @returns
 */
export const getWayPage = (params: { did?: number; projectCode?: number }) => {
  return GET<wayData[]>('/core/device/gateWayList', params)
}

/**
 * 获取设备详情-基本信息
 * @param params
 * @returns
 */
export const getDeviceDetail = (params: { did: number }) => {
  return GET('/core/device/getByDid', params)
}

export type AlarmPageParam = Page & {
  did: number
  alarmLevel?: number
  queryParam?: string
}

/**
 * 获取设备告警列表--分页
 * @param params
 * @returns
 */
export const getAlarmPage = (params: AlarmPageParam) => {
  return GET<{
    total: number
    data: any[]
  }>('/engine/alarmRecord/page', params)
}

export type AlarmCenterPageParam = Page & {
  projectCode?: string
  productKey?: string
  alarmLevel?: string
  searchKey?: string
  alarmContent?: string
  startTime?: string
  endTime?: string
}

/**
 * 告警中心-获取设备告警列表--分页
 * @param params
 * @returns
 */
export const getAlarmCenterPage = (params: AlarmCenterPageParam) => {
  return POST<{
    total: number
    data: any[]
  }>('/engine/alarmRecord/alarmPage', params, undefined, 'not-message')
}

/**
 * 解除告警
 * @param params
 * @returns
 */
export const relieveAlarm = (params: { id: number }) => {
  return POST('/engine/alarmRecord/relieveAlarm', params)
}

/**
 * 恢复告警
 * @param params
 * @returns
 */
export const recoverAlarm = (params: { id: number }) => {
  return POST('/engine/alarmRecord/recoverAlarm', params)
}

/**
 * 取消告警
 * @param params
 * @returns
 */
export const cancelAlarm = (params: { alarmRecordId: number }) => {
  return POST('/engine/open/alarmRecord/cancelAlarm', params)
}

export type SubDeviceParam = Page & {
  did: number
  queryParam?: string
}

/**
 * 获取子设备列表--分页
 * @param params
 * @returns
 */
export const getSubDevicePage = (params: SubDeviceParam) => {
  return GET<{
    total: number
    data: any[]
  }>('/core/device/subList', params)
}

/**
 * 子设备解除绑定
 * @param params
 * @returns
 */
export const removeBindSubDevice = (params: { did: number }) => {
  return POST('/core/device/removeBinding', params)
}

export type BindSubDeviceParam = {
  did: number
  deviceName: string
  childDidStr: string
}
/**
 * 子设备绑定
 * @param params
 * @returns
 */
export const bindSubDevice = (params: BindSubDeviceParam) => {
  return POST('/core/device/bindSubDevice', params)
}

export type UnBindPageParam = Page & {
  did: number
  queryParam?: string
}

/**
 * 未绑定当前网关的设备列表--分页
 * @param params
 * @returns
 */
export const getUnBindPage = (params: UnBindPageParam) => {
  return GET<{
    total: number
    data: any[]
  }>('/core/device/unbindList', params)
}

export type ModelPageParam = Page & {
  did: number
  identifier?: number
}

/**
 * 获取设备事件上报记录--分页
 * @param params
 * @returns
 */
export const getEventRecordPage = (params: ModelPageParam) => {
  return GET<{
    total: number
    data: any[]
  }>('/core/deviceData/getEventRecordPage', params)
}

export type PropertyRecordPageParam = Page & {
  did: number
  identifier?: number
  startTime: string
  endTime: string
}

/**
 * 获取设备属性上报记录--分页
 * @param params
 * @returns
 */
export const getPropertyRecordPage = (params: PropertyRecordPageParam) => {
  return GET<{
    total: number
    data: any[]
  }>('/core/deviceData/getPropertyRecordPage', params)
}

/**
 * 获取设备属性最新值--分页
 * @param params
 * @returns
 */
export const getPropertyReported = (params: ModelPageParam) => {
  return GET<{
    total: number
    data: any[]
  }>('/engine/rule-deviceData/getPropertyReported', params)
}

/**
 * 获取设备服务上报记录--分页
 * @param params
 * @returns
 */
export const getServiceRecordPage = (params: ModelPageParam) => {
  return GET<{
    total: number
    data: any[]
  }>('/engine/rule-deviceData/getServiceRecordPage', params)
}

/**
 * 获取设备影子
 * @param params
 * @returns
 */
export const getDeviceShadow = (params: { did: number }) => {
  return GET('/engine/deviceShadow/getDeviceShadow', params)
}

export type DeviceDesiredParam = {
  did: number
  productKey?: number
  deviceNumber?: string
  properties: any
}

/**
 * 设置设备影子预期值
 * @param params
 * @returns
 */
export const setDeviceDesired = (params: DeviceDesiredParam) => {
  return POST('/engine/deviceShadow/setDeviceDesired', params)
}

/**
 * 删除设备影子预期值
 * @param params
 * @returns
 */
export const deleteDeviceDesired = (params: DeviceDesiredParam) => {
  return DELETE('/engine/deviceShadow/deleteDeviceDesired', {}, params)
}

export type DeviceRawDataParam = Page & {
  did: number
  startTime: string
  endTime: string
  pageSize: number
  pageNum: number
}

/**
 * 分页查询设备原始数据
 * @param params
 * @returns
 */
export const getDeviceRawDataPage = (params: DeviceRawDataParam) => {
  return GET('/core/deviceData/getDeviceRawDataPage', params)
}

export type enableDeviceServerLogParam = {
  did: string
  enableServerLog: boolean
}

/**
 * 开启/关闭设备服务端日志
 * @param params
 * @returns
 */
export const enableDeviceServerLog = (params: enableDeviceServerLogParam) => {
  return POST('/core/serverLog/enableDeviceServerLog', params)
}

export type DeviceServerLogParam = Page & {
  productKey?: string
  traceId?: string
  deviceSearchKey?: string
  messageId?: number
  logType?: number
  startTime?: string
  endTime?: string
}

/**
 * 分页查询设备服务端日志记录
 * @param params
 * @returns
 */
export const getDeviceServerLogPage = (params: DeviceServerLogParam) => {
  return GET('/core/serverLog/getDeviceServerLog', params)
}

export type videoDeviceParam = {
  did: number
  identifier: string
  inputData: any
}
/**
 * 视频播放
 * @param params
 * @returns
 */
export const videoDevice = (params: videoDeviceParam) => {
  return POST('/core/open/thing/invokeService', params)
}

/**
 * 设备导入
 * @param params
 * @returns
 */
export const importDevices = (params: object[]) => {
  return POST('/core/device/importDevices', params)
}

/**
 * 设备上传模板
 * @param params
 * @returns
 */
export const exportDeviceTemplate = () => {
  return POST('/core/device/exportDeviceTemplate', {}, 'blob')
}

/**
 * 设备动参分页查询
 * @param params
 * @returns
 */
export const getDeviceParameterPage = (params: { did: string }) => {
  return GET('/core/deviceParameter/page', params)
}

export type editDeviceParameterPageParam = {
  id: number
  value: string
}
/**
 * 设备动参编辑
 * @param params
 * @returns
 */
export const editDeviceParameterPage = (params: editDeviceParameterPageParam) => {
  return GET('/core/deviceParameter/edit', params, undefined, 'have-message')
}

/**
 * 设备上传模板
 * @param params
 * @returns
 */
export const syncCloudDevice = (params: { did: number }) => {
  return POST('/core/device/syncCloudDevice', params)
}

/**
 * 设备动参导入
 * @param params
 * @returns
 */
export const importDeviceParameter = (params: object[]) => {
  return POST('/core/device/importDeviceParameter', params)
}

/**
 * 设备动参上传模板
 * @param params
 * @returns
 */
export const exportDeviceParameterTemplate = () => {
  return POST('/core/device/exportDeviceParameterTemplate', {}, 'blob')
}
