/*
 * @Author: liuyue
 * @Date: 2023-08-04 16:04:05
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-09 16:30:30
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type TagPage = Page & {
  tagName?: string
  tagType?: string
}

/**
 * 获取列表--分页
 * @param params
 * @returns
 */
export const getTagPage = (params: TagPage) => {
  return GET('/core/tag/getTagPage', params)
}

export type ReqAddTag = {
  tagName: string
  tagType: string
  tagDesc?: string
}
/**
 * 创建
 * @param params
 * @returns
 */
export const addTag = (params: ReqAddTag) => {
  return POST('/core/tag/saveTag', params)
}

export type ReqUpdateTag = ReqAddTag & {
  ids: number
}
/**
 * 更新
 * @param params
 * @returns
 */
export const updateTag = (params: ReqUpdateTag) => {
  return POST('/core/tag/updateTag', params)
}

/**
 * 删除
 * @param params
 * @returns
 */
export const deleteTag = (params: { id: number }) => {
  return POST(`/core/tag/deleteTag/${params.id}`)
}

export type ReqBindTag = {
  tagId: number
  refIds: string[]
}
/**
 * 为多个物模型、设备绑定一个tag
 * @param params
 * @returns
 */
export const bindTag = (params: ReqBindTag) => {
  return POST('/core/tag/bindTag', params)
}

/**
 * 为多个物模型、设备解绑一个tag
 * @param params
 * @returns
 */
export const unbindTag = (params: ReqBindTag) => {
  return POST('/core/tag/unbindTag', params)
}

export type TaTagRelationPage = Page & {
  word?: string
  tagId: number
}

/**
 * 根据tagId分页查询设备、物模型
 * @param params
 * @returns
 */
export const getTagRelationPage = (params: TaTagRelationPage) => {
  return GET('/core/tag/getTagRelationPage', params)
}
