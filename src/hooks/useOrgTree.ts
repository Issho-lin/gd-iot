/*
 * @Author: linqibin
 * @Date: 2023-05-11 16:25:54
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-12 10:01:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useQuery } from '@tanstack/react-query'
import { OrgApi } from '@/api/setting'
import { buildOrgTree } from '@/utils/tree'

export default function useOrgTree(queryKey: string[]) {
  return useQuery(queryKey, async () => {
    const res = await OrgApi.getOrgTree()
    const { code, data } = res
    if (code === 200 && data) {
      return buildOrgTree(data)
    }
    return []
  })
}
