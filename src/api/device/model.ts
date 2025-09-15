/*
 * @Author: liuyue
 * @Date: 2023-05-22 10:37:22
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-18 17:06:56
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type ProductPageParam = Page & {
  productStatus?: number
  word?: string
  orders?: string
}

export type ProductPageData = {
  id: number
  productName: string
  productKey: number
  productStatus: number
  productTag: string
  deviceCount: number
  createTime: string
  productDesc: string
  productConnectType: string
}
/**
 * 获取物模型管理列表--分页
 * @param params
 * @returns
 */
export const getProductPage = (params: ProductPageParam) => {
  return GET<{
    total: number
    data: ProductPageData[]
  }>('/core/product', params)
}

/**
 * 获取物模型连接协议
 * @param params
 * @returns
 */
export const getDictItem = (params: { dictCode: string }) => {
  return GET('/system/dictItem/listDictItem', params)
}

export type AddOrUpdataProductPageParam = {
  id?: number
  productName?: string
  nodeType?: string
  productDesc?: string
  productKey?: string
  productTag?: string
  productStatus?: string

  productDataReportPeriod?: number
  productManufacturer?: string

  productConnectType?: number
  productConnectTypeCustom?: string

  srcProductKey?: string //复制功能
}
/**
 * 新增物模型管理
 * @param params
 * @returns
 */
export const addProductPage = (params: AddOrUpdataProductPageParam) => {
  return POST('/core/product', params)
}

/**
 * 更新物模型管理
 * @param params
 * @returns
 */
export const updataProductPage = (params: AddOrUpdataProductPageParam) => {
  return POST('/core/product/update', params)
}

/**
 * 复制物模型管理
 * @param params
 * @returns
 */
export const copyProductPage = (params: AddOrUpdataProductPageParam) => {
  return POST('/core/product/copy', params)
}

//更新产品发布状态
export type updateProductStatusParam = {
  productStatus?: string
  productKey?: string
}
/**
 * 创建或更新属性
 * @param params
 * @returns
 */
export const updateProductStatus = (params: updateProductStatusParam) => {
  return POST('/core/product/updateProductStatus', params)
}

/**
 * 删除物模型管理
 * @param params
 * @returns
 */
export const deleteProductPage = (params: { key: number }) => {
  return POST(`/core/product/delete/key/${params.key}`)
}

/**
 * 获取物模型管理详情-基本信息
 * @param params
 * @returns
 */
export const getProductDetail = (params: { key: string }) => {
  return GET(`/core/product/key/${params.key}`)
}

//定义物模型相关
export type AddOrUpdataPropertyParam = {
  name: string
  identifier: string
  dataType: any
  ext?: any
  desc?: string
  productKey?: string
  propertySource?: string
  ruleConfig?: {
    triggerType: string
    ruleScript: string
    windowType: string
    windowLength: number
    aggregationFunction: string
  }
}
/**
 * 创建或更新属性
 * @param params
 * @returns
 */
export const addOrUpdataProperty = (params: AddOrUpdataPropertyParam) => {
  return POST('/core/thingElement/property', params)
}

export type AddOrUpdataServiceParam = {
  name: string
  identifier: string
  callType: string
  inputData?: any
  outputData?: any
  desc?: string
  productKey?: string
}
/**
 *创建或更新服务
 * @param params
 * @returns
 */
export const addOrUpdataService = (params: AddOrUpdataServiceParam) => {
  return POST('/core/thingElement/service', params)
}

export type AddOrUpdataEventParam = {
  name: string
  identifier: string
  eventType: string
  outputData?: any
  desc?: string
  productKey?: string
}
/**
 *创建或更新事件
 * @param params
 * @returns
 */
export const addOrUpdataEvent = (params: AddOrUpdataEventParam) => {
  return POST('/core/thingElement/event', params)
}

export type ModelPageParam = {
  productKey: string
  elementType?: number //元素类型 PROPERTY:属性 EVENT:事件 SERVICE:服务
}

/**
 * 获取物模型列表--分页
 * @param params
 * @returns
 */
export const getModelPage = (params: ModelPageParam) => {
  return GET('/core/thingElement/listDetail', params)
}

/**
 * 删除物模型
 * @param params
 * @returns
 */
export const deleteModelPage = (params: { id: number }) => {
  return POST(`/core/thingElement/delete/${params.id}`)
}

export type ThingVersion = {
  productKey: string
}

/**
 * 查询指定物模型的所有历史版本
 * @param params
 * @returns
 */
export const getThingVersion = (params: ThingVersion) => {
  return GET('/core/thingVersion/getThingVersionList', params)
}

/**
 * 查询单个物模型版本详情
 * @param params
 * @returns
 */
export const getThingVersionDetail = (params: { id: number }) => {
  return GET(`/core/thingVersion/getThingVersion/${params.id}`)
}

/**
 * 查询单个动态表单
 * @param params
 * @returns
 */
export const getForm = (params: { code: number }) => {
  return GET(`/core/form/getForm/${params.code}`)
}

export type importProductTslParam = {
  fileName: string
  content: string
}
/**
 * 物模型导入解析校验
 * @param params
 * @returns
 */
export const importProductTsl = (params: importProductTslParam) => {
  return POST('/core/thingElement/importTsl', params)
}

export type importProductParam = {
  profile: object
  properties: object[]
  events: object[]
  services: object[]
  dynamicParams?: object[]
}
/**
 * 物模型导入
 * @param params
 * @returns
 */
export const importProduct = (params: importProductParam) => {
  return POST('/core/product/inside/importProduct', params)
}

/**
 * 导出物模型TSL
 * @param params
 * @returns
 */
export const exportProduct = (params: { productKey: string }) => {
  return GET('/core/thingElement/exportTsl', params)
}

/**
 * 判断产品是否存在
 * @param params
 * @returns
 */
export const existsProduct = (params: { key: string }) => {
  return GET(`/core/product/exists/${params.key}`)
}

/**
 * 物模型动参分页查询
 * @param params
 * @returns
 */
export const getProductParameterPage = (params: { productKey: string }) => {
  return GET('/core/productParameter/page', params)
}

export type addProductParameterPageParam = {
  productKey: string
  parameterIdentify: string
  parameterName: string
}
/**
 * 物模型动参新增
 * @param params
 * @returns
 */
export const addProductParameterPage = (params: addProductParameterPageParam) => {
  return POST('/core/productParameter/add', params)
}

/**
 * 物模型动参删除
 * @param params
 * @returns
 */
export const deleteProductParameter = (params: { id: number }) => {
  return GET('/core/productParameter/del', params, undefined, 'have-message')
}

export type importElementParam = {
  productKey: string
  profileId: string
  thingElementImportDTOList: object[]
}

/**
 * 导入物模型属性
 * @param params
 * @returns
 */
export const importElement = (params: importElementParam) => {
  return POST('/core/thingElement/importElement', params)
}

/**
 * 导出物模型属性模板
 * @param params
 * @returns
 */
export const exportElementTemplate = () => {
  return POST('/core/thingElement/exportElementTemplate', {}, 'blob')
}

export type TopicPage = Page & {
  productKey?: string
  topic?: string
  identify?: string
}

/**
 * 自定义topic--分页
 * @param params
 * @returns
 */
export const getTopicPage = (params: TopicPage) => {
  return GET('/core/topic/page', params)
}

export type ReqAddTopic = {
  topic: string
  productKey: string
  topicType: string
  topicConfig: string
  topicMethod: string
  productFunction?: string
  identify?: string
}

/**
 * 创建
 * @param params
 * @returns
 */
export const addTopic = (params: ReqAddTopic) => {
  return POST('/core/topic/addTopic', params)
}

export type ReqUpdateTopic = ReqAddTopic & {
  id: number
}
/**
 * 更新
 * @param params
 * @returns
 */
export const updateTopic = (params: ReqUpdateTopic) => {
  return POST('/core/topic/updateTopic', params)
}

/**
 * 删除
 * @param params
 * @returns
 */
export const deleteTopic = (params: { id: number }) => {
  return GET('/core/topic/delTopic/', params)
}

export type ResFunctionTree = {
  order: number
  type: string
  cnName: string
  enName: string
  cnDesc: string
  enDesc: string
  content: string
  subNodes: ResFunctionTree[]
}
/**
 * 获取功能树
 * @returns 返回功能树数据
 */
export const getFunctionTree = () => {
  return GET<ResFunctionTree[]>('/core/thingElement/functionTree')
}

export type ReqEvalRule = {
  input: Record<any, any>
  script: string
}
export type ResEvalRule = {
  input: Record<any, any>
  output: Record<any, any>
  elapsed: number
}

/**
 * 评估规则
 * @param params 规则参数
 * @returns 评估结果
 */
export const evalRule = (params: ReqEvalRule) => {
  return POST<ResEvalRule>('/core/thingElement/evalRule', params)
}
