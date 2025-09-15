/*
 * @Author: liuyue
 * @Date: 2023-08-22 14:30:07
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-13 16:21:35
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET } from '@/api/request'

//文档中心地址
export const getForwardDocumentsPage = () => {
  return GET('/core/docCenter/forwardDocumentsPage')
}

//获取环境信息
export const getSystemInfo = () => {
  return GET('/core/environment/getSystemInfo')
}
