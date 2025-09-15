/*
 * @Author: linqibin
 * @Date: 2023-05-09 17:06:30
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-10 16:06:21
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

type ResMenuTree = {
  resId: string
  parentId: string
  tenantId: string
  resName: string
  resCode: string
  resUrl: string
}
/**
 * 获取菜单树
 * @returns
 */
export const getMenuTree = () => {
  return GET<ResMenuTree>('/system/res/menuRes')
}

export type ReqMenuPage = Page & {
  parentId?: string
  resName?: string
}

export type ResMenu = {
  resId: string
  parentId: string
  resName: string
  resCode: string
  resUrl: string
  resType: string
  resIcon: string
  sort: number
  status: 1 | 0
}
/**
 * 获取菜单列表-分页
 * @param params
 * @returns
 */
export const getMenuPages = (params: ReqMenuPage) => {
  return GET<{
    total: number
    data: ResMenu[]
  }>('/system/res/page', params)
}

export type ResType = {
  resCode: string
  resName: string
  sort: string
}

export type ResMenuDetail = ResMenu & {
  operate: ResType[]
  tab: ResType[]
  enName: string
  children: ResMenu[]
}
/**
 * 获取菜单详情
 * @param params
 * @returns
 */
export const getMenuDetail = (params: { resId: string }) => {
  return GET<ResMenuDetail>('/system/res/detail', params)
}

export type ReqAddMenu = {
  parentId?: number
  resName: string
  sort: string
  resUrl: string
  resCode: string
}
/**
 * 新增菜单
 * @param params
 * @returns
 */
export const addMenu = (params: ReqAddMenu) => {
  return POST('/system/res/save', params)
}

export type ReqUpdateMenu = ReqAddMenu & {
  resId: string
}
/**
 * 编辑菜单
 * @param params
 * @returns
 */
export const updateMenu = (params: ReqUpdateMenu) => {
  return POST('/system/res/update', params)
}

export type ReqInvokeMenu = {
  resId: string
  status: number
}

export const invokeMenu = (params: ReqInvokeMenu) => {
  return POST('/system/res/active', params)
}
