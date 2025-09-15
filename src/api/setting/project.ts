import { GET, POST } from '@/api/request'

export type ReqProjectPage = Page & {
  orgName?: string
  projectCode?: string
  projectName?: string
  status?: number
}

export type ResProject = {
  projectId: number
  projectCode: string
  projectName: string
  orgId: number
  orgName: string
  province: string
  city: string
  longitude: string
  latitude: string
  buildingNums: string
  houseNums: string
  status: number
  regionInfo: string
  street: string
}
/**
 * 获取项目列表-分页
 * @param params
 * @returns
 */
export const getProjectPages = (params: ReqProjectPage) => {
  return GET<{
    total: number
    data: ResProject[]
  }>('/system/project/page', params)
}

export type ReqAddProject = {
  orgId: number
  projectName: string
  street?: string
  longitude: number
  latitude: number
  managerName?: string
  projectArea?: number
  projectType?: number
  remarks?: string
  telephone?: string
}
/**
 * 新增项目
 * @param params
 * @returns
 */
export const addProject = (params: ReqAddProject) => {
  return POST('/system/project/add', params)
}

export type ReqUpdateProject = ReqAddProject & {
  projectCode: string
  projectId: number
}

/**
 * 编辑项目
 * @param params
 * @returns
 */
export const updateProject = (params: ReqUpdateProject) => {
  return POST('/system/project/modify', params)
}

export type ReqDeleteProject = {
  projectId: number
}

/**
 * 删除项目
 * @param params
 * @returns
 */
export const deleteProject = (params: ReqDeleteProject) => {
  return POST('/system/project/del', params)
}

export type ReqInvokeProject = {
  projectId: number
  status: number
}
/**
 * 项目启用/禁用
 * @param params
 * @returns
 */
export const invokeProject = (params: ReqInvokeProject) => {
  return POST('/system/project/changeStatus', params)
}

export type ResProjectList = {
  projectId: number
  projectCode: string
  projectName: string
}
/**
 * 获取项目列表-下拉选择
 * @returns
 */
export const getProjectList = () => {
  return GET<ResProjectList[]>('/system/common/project/list')
}

/**
 * 获取项目列表-下拉选择-全部包括冻结得
 * @returns
 */
export const getAllProjectList = () => {
  return GET<ResProjectList[]>('/system/common/project/noStatusList')
}
