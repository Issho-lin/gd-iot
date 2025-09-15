/*
 * @Author: linqibin
 * @Date: 2023-05-08 16:40:45
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-09 11:38:17
 * @Description: 用户管理api
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type ResRoles = {
  roleId: number
  roleName: string
}
/**
 * 获取用户角色列表-下拉选项
 * @returns
 */
export const getAccountRoles = () => {
  return GET<ResRoles[]>('/system/role/changeOrgRoles')
}

export type ReqAccount = Page & {
  searchKey?: string
}
export type ResAccount = {
  userId: number
  realName: string
  loginName: string
  status: number
  mobile: string
  lastLoginTime: string
  createTime: string
  roleNames: string
  roleIds: string
  creatorName: string
  email: string
  remark: string
  color: string
}
/**
 * 获取账号列表-分页
 * @param params
 * @returns
 */
export const getAccountPages = (params: ReqAccount) => {
  return GET<{
    total: number
    data: ResAccount[]
  }>('/system/gdUser/page', params)
}

export type ReqInvokeAccount = {
  userId: number
  status: number
}
/**
 * 账号启用/禁用
 * @param params
 * @returns
 */
export const invokeAccount = (params: ReqInvokeAccount) => {
  return POST('/system/gdUser/active', params)
}

export type ReqAddAccount = {
  loginName: string
  mobile: string
  roleIds: string
  realName: string
  headPhoto?: string
}
/**
 * 新增账号
 * @param params
 * @returns
 */
export const addAccount = (params: ReqAddAccount) => {
  return POST('/system/gdUser/save', params)
}

export type ReqUpdateAccount = ReqAddAccount & {
  userId: number
}
/**
 * 编辑账号
 * @param params
 * @returns
 */
export const updateAccount = (params: ReqUpdateAccount) => {
  return POST('/system/gdUser/update', params)
}

export type ResAccountDetail = {
  userId: number
  realName: string
  loginName: string
  headPhoto: string
  imagePath: string
  mobile: string
  email: string
  roleIds: string
  roleNames: string
  remark: string
}
/**
 * 获取账号详情
 * @param params
 * @returns
 */
export const getAccountDetail = (params: { userId: number }) => {
  return GET<ResAccountDetail>('/system/gdUser/detail', params)
}

export const resetAccountPassword = (params: { userId: number }) => {
  return POST('/system/gdUser/resetPass', params)
}
