/*
 * @Author: liuyue
 * @Date: 2023-09-08 16:13:22
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-08 17:15:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

//设备
export type DevicePage = Page & {
  productKey?: string
  keyword?: string
  adapterType?: string
}

/**
 * 获取列表--分页
 * @param params
 * @returns
 */
export const getDevicePage = (params: DevicePage) => {
  return GET('/adapter/device-adapter/getDevicePage', params)
}

export type updateDeviceSubscribe = {
  id: number
  dynamicParams?: any[]
}
/**
 * 配置动态参数
 * @param params
 * @returns
 */
export const updateDevice = (params: updateDeviceSubscribe) => {
  return POST('/adapter/device-adapter/updateDevice', params)
}

export type AdapterSubscribe = {
  productKey: string
  deviceNumber: string
}

/**
 * 启动适配器
 * @param params
 * @returns
 */
export const startAdapter = (params: AdapterSubscribe) => {
  return GET('/adapter/device-adapter/startAdapter', params)
}

/**
 * 停止适配器
 * @param params
 * @returns
 */
export const stopAdapter = (params: AdapterSubscribe) => {
  return GET('/adapter/device-adapter/stopAdapter', params)
}

/**
 * 重启适配器
 * @param params
 * @returns
 */
export const restartAdapter = (params: AdapterSubscribe) => {
  return GET('/adapter/device-adapter/restartAdapter', params)
}

//产品
export type ProductLkAdapter = Page & {
  keyword?: string
  adapterType?: string
  isAdapter?: number
}

/**
 * 分页查询产品映射
 * @param params
 * @returns
 */
export const getProductLkAdapterPage = (params: ProductLkAdapter) => {
  return GET('/adapter/productLkAdapter/getPage', params)
}

export type addProductLkAdapterSubscribe = {
  productKeys: string[]
  productNames: string[]
  adapterType: string
  isAdapter: boolean
}
/**
 * 创建产品映射
 * @param params
 * @returns
 */
export const addProductLkAdapter = (params: addProductLkAdapterSubscribe) => {
  return POST('/adapter/productLkAdapter', params)
}

export type deleteSubscribe = {
  id: number
  productKey: string
  adapterType: string
  isAdapter: boolean
}

/**
 * 删除产品映射
 * @param params
 * @returns
 */
export const deleteAdapter = (params: deleteSubscribe) => {
  return POST('/adapter/productLkAdapter/deleteById', params)
}

/**
 * 获取所有适配器类型-下拉选择
 * @returns
 */
export const getAllAdapterType = () => {
  return GET('/adapter/productLkAdapter/getAllAdapterType')
}
