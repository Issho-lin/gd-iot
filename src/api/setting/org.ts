import { GET, POST } from '@/api/request'

export type ResOrgTree = {
  orgId: number
  orgLevel: number
  orgName: string
  orgType: string
  sort: number
  parentId: number
  children?: ResOrgTree[]
}
/**
 * 获取机构树
 * @returns
 */
export const getOrgTree = () => {
  return GET<ResOrgTree[]>('/system/org/orgTree')
}

export type ReqOrgPage = Page & {
  parentId: number
  orgName?: string
  status?: number
}
export type ResOrg = {
  orgId: number
  orgCode: string
  orgName: string
  status: number
  parentId: number
  parentName: string
  imagePath: string
  companyLogo: string
  companyName: string
  webTabIcon: string
  webTabName: string
}
/**
 * 获取机构列表-分页
 * @param params
 * @returns
 */
export const getOrgPages = (params: ReqOrgPage) => {
  return GET<{
    total: number
    data: ResOrg[]
  }>('/system/org/getPageOrgInfo', params)
}

export type ReqAddOrg = {
  parentId?: number
  orgName: string
  companyLogo?: string
  companyName?: string
  webTabIcon?: string
  webTabName?: string
}
/**
 * 新增机构
 * @param params
 * @returns
 */
export const addOrg = (params: ReqAddOrg) => {
  return POST('/system/org/addOrgInfo', params)
}

export type ReqUpdateOrg = ReqAddOrg & {
  orgCode: string
  orgId: number
}
/**
 * 编辑机构
 * @param params
 * @returns
 */
export const updateOrg = (params: ReqUpdateOrg) => {
  return POST('/system/org/updateOrgInfo', params)
}

export type ReqInvokeOrg = {
  orgId: number
  orgName: string
  status: number
}
/**
 * 机构启用/禁用
 * @param params
 * @returns
 */
export const invokeOrg = (params: ReqInvokeOrg) => {
  return POST('/system/org/active', params)
}
