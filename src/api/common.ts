/*
 * @Author: linqibin
 * @Date: 2023-05-06 15:52:39
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-19 09:26:31
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET } from '@/api/request'
import type { ProductStatus, ProductNodeType } from '@/constans/product'
import type { ElementType, EventType, CallType, AccessMode, DataType } from '@/constans/model'

export type DefOrgType = {
  orgId?: number
  orgName?: string
  orgType?: string
  groupType?: string
}
export type ResMenuType = {
  resId: string
  resName: string
  enName: string
  resType: string
  resUrl: string
  sort: number
  parentId: string | number
  resCode: string
  parentName: string
  children?: ResMenuType[]
  grandName?: string
  grandId?: string
  tenantId?: number
}
export type ResOrgType = {
  orgId: number
  orgLevel: number
  orgName: string
  orgType: string
  sort: number
  parentId: number
  children?: ResOrgType[]
}

export type LogoInfoType = {
  companyLogo?: string
  companyName?: string
  webTabIcon?: string
  webTabName?: string
}

export type ResUserResource = {
  defOrg: DefOrgType
  resMenu: ResMenuType[]
  resOrg: ResOrgType[]
  logoInfo: LogoInfoType
}
/**
 * 获取用户资源（菜单，机构）
 * @returns
 */
export const getUserResource = () => {
  return GET<ResUserResource>('/system/res/userResource')
}

export type OperateType = {
  resName: string
  resCode: string
  resId: string
  sort: number
}
export type ResAuthWidgets = {
  operate: OperateType[]
  tab: string[]
}
export type ReqAuthWidgets = {
  resId: string
}
/**
 * 获取授权的控件
 * @param params
 * @returns
 */
export const getAuthWidgets = (params: ReqAuthWidgets) => {
  return GET<ResAuthWidgets>('/system/res/operate', params)
}

/**
 * 文件上传地址
 */
export const uploadUrl = '/system/file/upload'

export type ResProduct = {
  id: number
  productKey: string
  productSecret: string
  productName: string
  nodeType: `${ProductNodeType}`
  productTag: string
  productDesc: string
  productConnectType: string
  productProtocolType: string
  productStatus: `${ProductStatus}`
  tenantId: number
  createUser: string
  createTime: string
  updateUser: string
  updateTime: string
}
/**
 * 已发布的物模型列表
 * @returns
 */
export const getPublishedProductList = () => {
  return GET<ResProduct[]>('/core/product/getProductList?productStatus=PUB')
}

export type ReqByProduct = {
  productKey: string
  projectCode?: string
}
export type ResDevice = {
  version: any
  id: number
  productKey: string
  deviceNumber: string
  deviceSecret: string
  did: string
  deviceName: string
  deviceTag: string
  deviceDesc: string
  tenantId: number
  remark: string
  createUser: string
  createTime: string
  updateUser: string
  updateTime: string
}
/**
 * 根据物模型获取设备列表
 * @param params
 * @returns
 */
export const getDevListByProduct = (params: ReqByProduct) => {
  return GET<ResDevice[]>('/core/device/deviceList', params)
}

export type ReqElementByProduct = ReqByProduct & {
  elementType?: `${ElementType}`
}
export type ElPropertyType = {
  id: number
  profileId: number
  productKey: string
  identifier: string
  name: string
  accessMode: `${AccessMode}`
  desc: string
  dataType: {
    type: `${DataType}`
    specs: any
    /** array类型特有 */
    subType: string
  }
}
export type ElEventType = {
  id: number
  profileId: number
  productKey: string
  identifier: string
  name: string
  eventType: `${EventType}`
  desc: string
  outputData: {
    identifier: string
    name: string
    dataType: ElPropertyType['dataType']
  }[]
}
export type ElServiceType = {
  id: number
  profileId: number
  productKey: string
  identifier: string
  name: string
  callType: `${CallType}`
  desc: string
  inputData: ElEventType['outputData']
  outputData: ElEventType['outputData']
}
export type ResThingElement = {
  properties: ElPropertyType[]
  events: ElEventType[]
  services: ElServiceType[]
}
/**
 * 根据物模型查询元素
 * @param params
 * @returns
 */
export const getThingElementByProduct = (params: ReqElementByProduct) => {
  return GET<ResThingElement>('/core/thingElement/listDetail', params)
}

/**
 * 获取系统常量
 * @param params
 * @returns
 */
export const getSystemConstant = (params: { dictCode: string }) => {
  return GET('/system/dictItem/listDictItem', params)
}

/**
 * 获取状态码映射
 * @param params
 * @returns
 */
export const getCodeMapping = () => {
  return GET('/core/environment/getCodeMapping')
}
