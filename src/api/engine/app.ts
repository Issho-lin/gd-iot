/*
 * @Author: liuyue
 * @Date: 2023-08-03 09:51:57
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-04 11:21:38
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST, POSTFORM } from '@/api/request'

export type ServerSubscribePage = Page & {
  productKey?: number
  appKey?: string
}

export type ServerSubscribePages = {
  id: number
  productKey: string
  productName: string
  appKey: string
  appName: string
  subType: number
  createTime: string
  createUser: string
  updateTime: string
  updateUser: string
}
/**
 * 获取列表--分页
 * @param params
 * @returns
 */
export const getServerSubscribePage = (params: ServerSubscribePage) => {
  return GET<{
    total: number
    records: ServerSubscribePages[]
  }>('/engine/serverSubscribe/getServerSubscribePage', params)
}

export type ReqAddServerSubscribe = {
  apps: any[]
  productKey: string
  subType: string
  pubProtocol: string
}
/**
 * 新增
 * @param params
 * @returns
 */
export const addServerSubscribe = (params: ReqAddServerSubscribe) => {
  return POST('/engine/serverSubscribe/saveServerSubscribe', params)
}

export type ReqUpdateServerSubscribe = ReqAddServerSubscribe & {
  ids: number
}
/**
 * 更新
 * @param params
 * @returns
 */
export const updateServerSubscribe = (params: ReqUpdateServerSubscribe) => {
  return POST('/engine/serverSubscribe/updateServerSubscribe', params)
}

/**
 * 删除
 * @param params
 * @returns
 */
export const deleteServerSubscribe = (params: { ids: number }) => {
  return POSTFORM('/engine/serverSubscribe/deleteServerSubscribe', params)
}

/**
 * 获取第三方应用集合-下拉选择
 * @returns
 */
export const getThirdAppList = () => {
  return GET('/system/thirdApp/list')
}

/**
 * 根据appKey查询推送协议类型集合-下拉选择
 * @returns
 */
export const getPubProtocolsByAppKey = (params: { appKey: string }) => {
  return GET('/engine/serverSubConfig/getPubProtocolsByAppKey', params)
}

export type ConfigPage = Page & {
  appKey?: string
}

/**
 * 获取列表--分页
 * @param params
 * @returns
 */
export const getConfigPage = (params: ConfigPage) => {
  return GET('/engine/serverSubConfig/queryByPage', params)
}

export type ReqAddConfigServerSubscribe = {
  appKey: string
  appName: string
  pubProtocol: string
  param: {
    host: string
    username: string
    password: string
    vhost?: string
    exchangeName?: string
    topic?: string
    acks?: string
    groupName?: string
    method?: string
    contentType?: string
    path?: string
    clientId?: string
  }
}
/**
 * 新增
 * @param params
 * @returns
 */
export const addConfigServerSubscribe = (params: ReqAddConfigServerSubscribe) => {
  return POST('/engine/serverSubConfig/add', params)
}

export type ReqUpdateConfigServerSubscribe = ReqAddConfigServerSubscribe & {
  id: number
}
/**
 * 更新
 * @param params
 * @returns
 */
export const updateConfigServerSubscribe = (params: ReqUpdateConfigServerSubscribe) => {
  return POST('/engine/serverSubConfig/update', params)
}

/**
 * 删除
 * @param params
 * @returns
 */
export const deleteConfigServerSubscribe = (params: { id: number }) => {
  return POSTFORM('/engine/serverSubConfig/delete', params)
}

/**
 * 连接测试
 * @param params
 * @returns
 */
export const connectTest = (params: ReqAddConfigServerSubscribe) => {
  return POST('/engine/serverSubConfig/connectTest', params)
}
