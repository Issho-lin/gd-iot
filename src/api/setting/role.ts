/*
 * @Author: linqibin
 * @Date: 2023-05-09 11:54:51
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-09 16:45:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type ReqRole = Page & {
  roleName?: string
}

export type ResRole = {
  roleId: number
  roleCode: string
  roleName: string
  remarks: string
  createTime: string
  creatorName: string
}

/**
 * 获取角色列表-分页
 * @param params
 * @returns
 */
export const getRolePages = (params: ReqRole) => {
  return GET<{
    total: number
    data: ResRole[]
  }>('/system/role/page', params)
}

export type AuthOrg = {
  orgId: number
  orgName: string
  orgType: string
  parentId: number
  sort: number
  checked: boolean
  orgLevel: number
  children: AuthOrg[]
}

export type AuthProj = {
  projectId: number
  projectName: string
  projectCode: string
  checked: boolean
}

export type AuthRes = {
  resId: number
  resName: string
  resType: string
  parentId: number
  checked: boolean
  sort: number
  children: AuthRes[]
}

export type ResRoleAuth = {
  authOrg: AuthOrg[]
  authProj: AuthProj[]
  authRes: AuthRes[]
}

export type ReqRoleAuthProj = {
  roleId?: number
  orgIds: string
}
/**
 * 获取角色授权机构，菜单，项目
 * @param params
 * @returns
 */
export const getRoleAuthRes = (params: { roleId?: number }) => {
  return GET<ResRoleAuth>('/system/role/authRes', params)
}

export const getRoleAuthProject = (params: ReqRoleAuthProj) => {
  return GET<{
    authProj: AuthProj[]
  }>('/system/role/authProj', params)
}

export type ReqAddRole = {
  roleName: string
  organIds: string[]
  projectIds?: string[]
  resIds?: string[]
  remarks?: string
}
/**
 * 新增角色
 * @param params
 * @returns
 */
export const addRole = (params: ReqAddRole) => {
  return POST('/system/role/save', params)
}

export type ReqUpdateRole = ReqAddRole & {
  roleId: number
}
/**
 * 角色授权
 * @param params
 * @returns
 */
export const updateRole = (params: ReqUpdateRole) => {
  return POST('/system/role/update', params)
}

export const deleteRole = (params: { roleId: number }) => {
  return POST('/system/role/delete', params)
}
