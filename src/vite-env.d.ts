/*
 * @Author: linqibin
 * @Date: 2023-05-05 09:54:43
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-23 09:07:02
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
/// <reference types="vite/client" />

declare type RouteConfig = {
  path: string
  component?: string
  redirect?: string
  children?: RouteConfig
  wrappers?: string[]
}[]

declare type Page = {
  pageNum: number
  pageSize: number
}

declare type Options<T = any> = {
  version?: any
  value: any
  label: string
  code?: string
  extra?: T
  children?: Option<T>[]
}
