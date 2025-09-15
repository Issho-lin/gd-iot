/*
 * @Author: liuyue
 * @Date: 2024-01-19 10:25:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-03-15 14:30:04
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { GET, POST } from '@/api/request'

/**
 * 获取角色名称
 * @param params
 * @returns
 */
export const getRoleList = () => {
  return GET('/core/ai/role/getList')
}

export type AddOrUpdataRoleParam = {
  id?: number
  roleName: string
  roleDesc: string
  roleDefinition: string
  extraDesc?: string
}
/**
 * 新增角色
 * @param params
 * @returns
 */
export const addRole = (params: AddOrUpdataRoleParam) => {
  return POST('/core/ai/role/add', params)
}

/**
 * 更新角色
 * @param params
 * @returns
 */
export const updataRole = (params: AddOrUpdataRoleParam) => {
  return POST('/core/ai/role/update', params)
}

/**
 * 删除角色
 * @param params
 * @returns
 */
export const deleteRole = (params: { id: number }) => {
  return GET('/core/ai/role/del', params)
}

export type setAiChatParam = {
  roleId: number
  content: string
  sessionId?: number
}

/**
 * 对话接口
 * @param params
 * @returns
 */
export const setAiChat = (params: setAiChatParam) => {
  return POST('/core/ai/chat/chat', params)
}

export type AddChatParam = {
  sessionId: number
  chatMessageList: any
  roleName: string
  roleId: number
}
/**
 * 保存\点赞对话
 * @param params
 * @returns
 */
export const addChat = (params: AddChatParam) => {
  return POST('/core/ai/chat/add', params)
}

/**
 * 清除会话
 * @param params
 * @returns
 */
export const delAiChat = (params: { sessionId: string }) => {
  return GET('/core/ai/chat/delSession', params)
}

export type submitAiChatParam = {
  productKey: string
  code: string
  type: string
  productFunction: string
  identify?: string
}

/**
 * AI代码提交
 * @param params
 * @returns
 */
export const submitAiChat = (params: submitAiChatParam) => {
  return POST('/core/ai/chat/commit', params)
}

/**
 * 校验插件是否已部署
 * @param params
 * @returns
 */
export const isDeployPlugin = (params: { productKey: string }) => {
  return POST('/core/plugin/isDeployPlugin', params)
}
