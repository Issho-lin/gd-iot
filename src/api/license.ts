/*
 * @Author: liuyue
 * @Date: 2024-11-26 09:48:02
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-27 15:01:17
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type ReqLicenseCenterPage = Page & {
  projectKeyword?: string
}

/**
 * 获取第三方应用管理-分页
 * @param params
 * @returns
 */
export const getLicenseCenterAppPages = (params: ReqLicenseCenterPage) => {
  return GET<{
    total: number
    data: any[]
  }>('/license/licenseCenter/page', params)
}

export type ReqAddLicenseCenter = {
  projectCode: string
  projectName: string
  expireDate: string
  hardwareInfo: string
}
/**
 * 新增
 * @param params
 * @returns
 */
export const addLicenseCenter = (params: ReqAddLicenseCenter) => {
  return POST('/license/licenseCenter/save', params)
}

export type ReqLicenseCenterStatus = {
  id: number
  status: boolean
}

/**
 * 状态启用/禁用
 * @param params
 * @returns
 */
export const changeLincenseStatus = (params: ReqLicenseCenterStatus) => {
  return POST('/license/licenseCenter/status', params)
}

export type ReqRenewalLicenseCenter = {
  id: number
  expireDate: string
}

/**
 * 续期
 * @param params
 * @returns
 */
export const renewalLincenseCenter = (params: ReqRenewalLicenseCenter) => {
  return POST('/license/licenseCenter/renewal', params)
}

/**
 * 导出
 * @param params
 * @returns
 */
export const exportLincenseCenter = (params: { id: number }) => {
  return POST(`/license/licenseCenter/export/${params.id}`)
}

/**
 * 客户端-导出
 * @param params
 * @returns
 */
export const exportLincense = () => {
  return POST('/system/license/export')
}

/**
 * 客户端-导入
 * @param params
 * @returns
 */
export const importLincense = (params: { data: string }) => {
  return POST('/system/license/import', params)
}

/**
 * 客户端-校验license
 * @param params
 * @returns
 */
export const validLincense = () => {
  return GET('/system/license/valid')
}
