/*
 * @Author: liuyue
 * @Date: 2023-08-03 09:51:57
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-16 17:21:30
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type CleanPage = Page & {
  dataCleanName?: string
  status?: string
}

/**
 * 获取列表--分页
 * @param params
 * @returns
 */
export const getCleanPage = (params: CleanPage) => {
  return GET('/engine/clean/page', params)
}

export type cleansProps = {
  productKey?: string
  propertyFilter?: {
    propertyIdentifier?: string
    operator?: string
    value?: string
    valueName?: string
  }
}

export type RepearsProps = {
  productKey: string
}

export type conditionRequestListProps = {
  productKey: string
  propertyIdentifier?: string
  operator?: string
  value?: string
  valueName?: string
  cleanType?: string
}

export type ReqAddClean = {
  dataCleanName: string
  remark?: string
  cleanStrategy: string
  conditionRequestList: conditionRequestListProps[]
}

/**
 * 新增
 * @param params
 * @returns
 */
export const addClean = (params: ReqAddClean) => {
  return POST('/engine/clean/add', params)
}

export type ReqUpdateClean = ReqAddClean & {
  cleanId: number
}
/**
 * 更新
 * @param params
 * @returns
 */
export const updateClean = (params: ReqUpdateClean) => {
  return POST('/engine/clean/update', params)
}

/**
 * 删除
 * @param params
 * @returns
 */
export const deleteClean = (params: { cleanId: number }) => {
  return GET('/engine/clean/del', params)
}

/**
 * 详情
 * @returns
 */
export const getCleanDetail = (params: { cleanId: number }) => {
  return GET('/engine/clean/detail', params)
}

export type ReqUpdateCleanStatus = {
  cleanId: number
  status: string
}
/**
 * 启用禁用
 * @param params
 * @returns
 */
export const updateCleanStatus = (params: ReqUpdateCleanStatus) => {
  return POST('/engine/clean/active', params)
}
