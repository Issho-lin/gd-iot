/*
 * @Author: linqibin
 * @Date: 2023-05-08 15:22:48
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-08 17:42:52
 * @Description: 操作日志api
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET } from '@/api/request'

export type ReqLog = Page & {
  startDt?: string
  endDt?: string
  searchKey?: string
}

export type ResLog = {
  id: number
  createTime: string
  creator: number
  creatorName: string
  ip: string
  module: string
  remarks: string
  request: string
  response: string
}
/**
 * 获取操作日志列表-分页
 * @param params
 * @returns
 */
export const getLogPages = (params: ReqLog) => {
  return GET<{
    total: number
    data: ResLog[]
  }>('/system/oplog/page', params)
}
