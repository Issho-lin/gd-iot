/*
 * @Author: liuyue
 * @Date: 2023-08-17 14:20:02
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-25 16:23:53
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { POST } from '@/api/request'

export type ReqConnectInfo = {
  deviceNumber: string
  productKey: string
  deviceSecret: string
  timestamp?: string
}

/**
 * 获取设备连接信息
 * @param params
 * @returns
 */
export const getConnectInfo = (params: ReqConnectInfo, message?: string) => {
  return POST('/core/connectInfo/get', params, undefined, message)
}
