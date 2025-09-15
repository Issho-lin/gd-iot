/*
 * @Author: liuyue
 * @Date: 2023-12-12 11:09:21
 * @LastEditors: liuyue
 * @LastEditTime: 2024-02-04 11:13:23
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { GET, POST } from '@/api/request'

export type OtaPackagePage = Page & {
  productKey?: number
  name?: string
}

/**
 * 分页查询OTA升级包
 * @param params
 * @returns
 */
export const getOtaPackagePage = (params: OtaPackagePage) => {
  return GET('/core/otaPackage/getOtaPackagePage', params)
}

export type AddOrUpdataOtaPack = {
  id?: number
  name?: string
  productKey?: string
  pkgType?: string
  version?: string
  sign?: string
  pkgUrl?: string
  requireVerify?: boolean
  pkgDesc?: string
  pkgSize?: number
}

/**
 * 创建OTA升级包
 * @param params
 * @returns
 */
export const addOtaPack = (params: AddOrUpdataOtaPack) => {
  return POST('/core/otaPackage/saveOtaPackage', params)
}

/**
 * 更新OTA升级包
 * @param params
 * @returns
 */
export const updataOtaPack = (params: AddOrUpdataOtaPack) => {
  return POST('/core/otaPackage/updateOtaPackage', params)
}

/**
 * 删除OTA升级包
 * @param params
 * @returns
 */
export const deleteOtaPack = (params: { id: number }) => {
  return POST(`/core/otaPackage/deleteOtaPackage/${params.id}`)
}

export type VerifyOtaPackage = {
  pkgId?: number
  version?: string
  did?: string
  timeout?: number
}

/**
 * 验证OTA升级包
 * @param params
 * @returns
 */
export const verifyOtaPackage = (params: VerifyOtaPackage) => {
  return POST('/core/otaPackage/verifyOtaPackage', params)
}

export type UploadUrl = {
  fileName?: string
  bucket?: string
}

/**
 * 获取文件上传url
 * @param params
 * @returns
 */
export const getUploadUrl = (params: UploadUrl) => {
  return GET('/system/file/getUploadUrl', params)
}

/**
 * 查询单个OTA升级包
 * @param params
 * @returns
 */
export const getOtaPackageDetail = (params: { id: number }) => {
  return GET(`/core/otaPackage/getOtaPackage/${params.id}`)
}

export type batchUpgradePackParams = {
  pkgId: number
  planStrategyType: string
  scopeType: string
  projectCode?: string
  oldVersion?: string
  upgradeTimeType: string
  upgradeStartTime?: number
  upgradeStopTime?: number
  pushFreq: number
  retryInterval: string
  maxRetryNumber?: number
  deviceTimeout: number
  coverPrePlan: boolean
  onlyForNewUploadVersion?: boolean
}

/**
 * 批量升级
 * @param params
 * @returns
 */
export const batchUpgradePack = (params: batchUpgradePackParams) => {
  return POST('/core/otaPlan/saveOtaPlan', params)
}

export type OtaPlanPage = Page & {
  pkgId: number
}

/**
 * 分页查询批次管理
 * @param params
 * @returns
 */
export const getOtaPlanPage = (params: OtaPlanPage) => {
  return GET('/core/otaPlan/getOtaPlanPage', params)
}

/**
 * 查询单个批次
 * @param params
 * @returns
 */
export const getOtaPlanDetail = (params: { planId: number }) => {
  return GET(`/core/otaPlan/getOtaPlan/${params.planId}`)
}

/**
 * 取消单个批次
 * @param params
 * @returns
 */
export const cancelOtaPlanDetail = (params: { planId: number }) => {
  return GET(`/core/otaPlan/cancelOtaPlan/${params.planId}`)
}

export type OtaPlanDevicePage = Page & {
  pkgId: number
  planId?: number
  queryParam?: string
}

/**
 * 分页查询OTA升级设备
 * @param params
 * @returns
 */
export const getOtaPlanDevicePage = (params: OtaPlanDevicePage) => {
  return GET('/core/otaPlanDevice/getOtaPlanDevicePage', params)
}

/**
 * 取消升级
 * @param params
 * @returns
 */
export const cancelUpgrade = (params: { id: number }) => {
  return GET(`/core/otaPlanDevice/cancelUpgrade/${params.id}`)
}

/**
 * 重新升级
 * @param params
 * @returns
 */
export const reUpgrade = (params: { id: number }) => {
  return GET(`/core/otaPlanDevice/reUpgrade/${params.id}`)
}

/**
 * 查询单个ota数据分析
 * @param params
 * @returns
 */
export const getOtaPlanStatistic = (params: { id: number }) => {
  return GET(`/core/otaPlanStatistic/getOtaPlanStatistic/${params.id}`)
}
