/*
 * @Author: liuyue
 * @Date: 2023-08-16 11:48:02
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-16 16:01:06
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type ReqThirdAppPage = Page & {
  searchKey?: string
}

/**
 * 获取第三方应用管理-分页
 * @param params
 * @returns
 */
export const getThirdAppPages = (params: ReqThirdAppPage) => {
  return GET<{
    total: number
    data: any[]
  }>('/system/thirdApp/page', params)
}

export type ReqAddThirdApp = {
  thirdAppName: string
  projectIds?: number[]
  organizeIds: number[]
  managerName?: string
  telephone?: string
  remark?: string
}
/**
 * 新增
 * @param params
 * @returns
 */
export const addThirdApp = (params: ReqAddThirdApp) => {
  return POST('/system/thirdApp/add', params)
}

export type ReqUpdateThirdApp = ReqAddThirdApp & {
  id: number
}

/**
 * 编辑
 * @param params
 * @returns
 */
export const updateThirdApp = (params: ReqUpdateThirdApp) => {
  return POST('/system/thirdApp/update', params)
}

export type ReqFreezeThirdApp = {
  id: number
  status: number //0 解冻  1 解冻
}

/**
 * 冻结/解冻
 * @param params
 * @returns
 */
export const freezeThirdApp = (params: ReqFreezeThirdApp) => {
  return GET('/system/thirdApp/freeze', params)
}

/**
 * 获取第三方应用详情
 * @param params
 * @returns
 */
export const getThirdAppDetail = (params: { id: number }) => {
  return GET('/system/thirdApp/detail', params)
}

export type ResProjectList = {
  projectId: number
  projectCode: string
  projectName: string
}
