/*
 * @Author: liuyue
 * @Date: 2023-08-09 16:30:37
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-11 11:05:48
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

/**
 * 获取组织树
 * @param params
 * @returns
 */
export const getOrgTree = () => {
  return GET('/system/org/orgTree')
}

export type ReqAddOrg = {
  parentId: number
  orgName: string
  sort: number
}
/**
 * 新增组织
 * @param params
 * @returns
 */
export const addOrg = (params: ReqAddOrg) => {
  return POST('/system/org/addOrgInfo', params)
}

export type ReqUpdataOrg = {
  parentId: number
  orgName: string
  orgId: number
  sort: number
}

/**
 * 编辑组织
 * @param params
 * @returns
 */
export const updateOrg = (params: ReqUpdataOrg) => {
  return POST('/system/org/updateOrgInfo', params)
}

/**
 * 删除组织
 * @param params
 * @returns
 */
export const deleteOrg = (params: { orgId: number }) => {
  return GET('/system/org/delete', params)
}

export type ProjectPage = Page & {
  orgId: number
}

/**
 * 分页获取项目
 * @param params
 * @returns
 */
export const getProjectPage = (params: ProjectPage) => {
  return GET('/system/project/page', params)
}

export type ReqAddProject = {
  sourceType: string
  orgId: string
  projectName?: string
  projectCode?: string
  projectId?: string
  province: string
  street: string
  managerName?: string
  telephone?: string
  remarks?: string
}
/**
 * 新增项目
 * @param params
 * @returns
 */
export const addProject = (params: ReqAddProject) => {
  return POST('/system/project/add', params)
}

/**
 * 编辑组织
 * @param params
 * @returns
 */
export const updateProject = (params: ReqAddProject) => {
  return POST('/system/project/modify', params)
}

export type ReqChangeOrgProject = {
  projectId: string
  status: number
}

/**
 * 冻结 解冻组织
 * @param params
 * @returns
 */
export const changeProject = (params: ReqChangeOrgProject) => {
  return POST('/system/project/changeStatus', params)
}

export type ReqSynProject = {
  projectCode: string
  sourceType: string
}

/**
 * 同步空间科技项目
 * @param params
 * @returns
 */
export const synProject = (params: ReqSynProject) => {
  return POST('/system/project/synProject', params)
}

/**
 * 获取项目详情
 * @param params
 * @returns
 */
export const getProjectDetail = (params: { projectId: number }) => {
  return GET('/system/project/detail', params)
}

export type RemoveProjectAppConn = {
  projectId: string
  appId: number
}

/**
 * 解除项目和应用的关联关系
 * @param params
 * @returns
 */
export const removeProjectAppConn = (params: RemoveProjectAppConn) => {
  return GET('/system/project/removeProjectAppConn', params)
}

/**
 * 获取区域信息
 * @param params
 * @returns
 */
export const getArea = () => {
  return GET('/system/project/getArea')
}
