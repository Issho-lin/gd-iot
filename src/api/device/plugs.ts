/*
 * @Author: liuyue
 * @Date: 2023-08-04 16:04:05
 * @LastEditors: liuyue
 * @LastEditTime: 2024-05-22 18:28:44
 * @Description:插件管理
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type PluginPage = Page & {
  productKey?: string
}

/**
 * 获取列表--分页
 * @param params
 * @returns
 */
export const getPluginPage = (params: PluginPage) => {
  return GET('/core/plugin/getPluginPage', params)
}

/**
 * 查询单个插件
 * @param params
 * @returns
 */
export const getPluginDetail = (params: { id: number }) => {
  return GET(`/core/plugin/getPlugin/${params.id}`)
}

export type ReqAddPlugin = {
  productKey: string
  encodeScript: string
  decodeScript: string
}
/**
 * 创建
 * @param params
 * @returns
 */
export const addPlugin = (params: ReqAddPlugin) => {
  return POST('/core/plugin/savePlugin', params)
}

export type ReqUpdatePlugin = ReqAddPlugin & {
  ids: number
}
/**
 * 更新
 * @param params
 * @returns
 */
export const updatePlugin = (params: ReqUpdatePlugin) => {
  return POST('/core/plugin/updatePlugin', params)
}

/**
 * 禁用插件
 * @param params
 * @returns
 */
export const disablePlugin = (params: { id: number }) => {
  return GET(`/core/plugin/disablePlugin/${params.id}`)
}

export type ReqDebugPlugin = {
  id: number
  encodeScript?: string
  decodeScript?: string
  type: string
  encodeInput?: string
  decodeInput?: string
}
/**
 * 调试插件
 * @param params
 * @returns
 */
export const debugTag = (params: ReqDebugPlugin) => {
  return POST('/core/plugin/debugPlugin', params)
}

export type ReqDeployPlugin = {
  id: number
  encodeScript?: string
  decodeScript?: string
}

/**
 * 保存并部署插件
 * @param params
 * @returns
 */
export const deployTag = (params: ReqDeployPlugin) => {
  return POST('/core/plugin/deployPlugin', params)
}

export type ReqBindTopic = {
  productKey: string
  topicId: number
  pluginId: string
}
/**
 * 绑定topic
 * @param params
 * @returns
 */
export const bindTopic = (params: ReqBindTopic) => {
  return POST('/core/plugin/bindTopic', params)
}

/**
 * 绑定topic
 * @param params
 * @returns
 */
export const unBindTopic = (params: { pluginId: number }) => {
  return POST('/core/plugin/unBindTopic', params)
}

/**
 * 删除
 * @param params
 * @returns
 */
export const deletePlugin = (params: { id: number }) => {
  return GET('/core/plugin/del', params)
}
