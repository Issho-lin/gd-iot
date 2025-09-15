/*
 * @Author: linqibin
 * @Date: 2023-05-19 09:26:24
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-19 09:40:10
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { CommonApi } from '@api'
import { useQuery } from '@tanstack/react-query'
/**
 * 获取产品下拉列表
 * @param queryKey
 * @returns
 */
export default function useProduct(queryKey: string[]) {
  return useQuery(queryKey, async () => {
    const res = await CommonApi.getPublishedProductList()
    const { data } = res
    if (Array.isArray(data)) {
      return data.map((item) => ({
        label: item.productName,
        value: item.productKey,
      }))
    }
    return []
  })
}
