/*
 * @Author: liuyue
 * @Date: 2024-10-15 18:15:12
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-27 11:21:28
 * @Description:
 *
 * Copyright (c) 2024 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

//获取系统配置
export const getSystemConfiguration = () => {
  return GET('/system/systemConfiguration/getSystemConfiguration')
}

export type ReqSystemConfiguration = {
  systemLogo: string
  systemName: string
  nodeType?: string
}

//修改系统配置
export const updateSystemConfiguration = (params: ReqSystemConfiguration) => {
  return POST('/system/systemConfiguration/updateSystemConfiguration', params)
}
