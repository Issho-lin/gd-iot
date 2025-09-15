/*
 * @Author: liuyue
 * @Date: 2023-12-06 10:09:41
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-06 17:02:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

/**
 * 场景类型集合
 * @param params
 * @returns
 */
export const getSceneTypeList = () => {
  return GET('/core/sceneType/getSceneTypeList')
}

export type AddOrUpdataSceneTypeParam = {
  sceneTypeId?: number
  sceneTypeName: string
  sceneTypeCode: string
}
/**
 * 新增场景类型
 * @param params
 * @returns
 */
export const addSceneType = (params: AddOrUpdataSceneTypeParam) => {
  return POST('/core/sceneType/save', params)
}

/**
 * 编辑场景类型
 * @param params
 * @returns
 */
export const updataSceneType = (params: AddOrUpdataSceneTypeParam) => {
  return POST('/core/sceneType/update', params)
}

/**
 * 删除场景类型
 * @param params
 * @returns
 */
export const deleteSceneType = (params: { sceneTypeId: number }) => {
  return GET('/core/sceneType/del', params)
}

export type ProductTypePageParam = Page & {
  sceneTypeId?: number
  productTypeName?: string
}

/**
 * 分页获取物模型分类
 * @param params
 * @returns
 */
export const getProductTypePage = (params: ProductTypePageParam) => {
  return GET('/core/productType/page', params)
}

export type AddOrUpdataProductTypeParam = {
  sceneTypeId?: number
  productTypeName?: string
  productTypeCode?: string
  productTypeId?: number
}

/**
 * 新增物模型分类
 * @param params
 * @returns
 */
export const addProductType = (params: AddOrUpdataProductTypeParam) => {
  return POST('/core/productType/save', params)
}

/**
 * 编辑物模型分类
 * @param params
 * @returns
 */
export const updataProductType = (params: AddOrUpdataProductTypeParam) => {
  return POST('/core/productType/update', params)
}

/**
 * 删除物模型分类
 * @param params
 * @returns
 */
export const deleteProductType = (params: { productTypeId: number }) => {
  return GET('/core/productType/del', params)
}

/**
 * 物模型类型树集合
 * @param params
 * @returns
 */
export const getSceneTypeTree = () => {
  return GET('/core/sceneType/getSceneTypeTree')
}
