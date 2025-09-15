/*
 * @Author: liuyue
 * @Date: 2023-08-10 15:27:02
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-10 15:53:21
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useQuery } from '@tanstack/react-query'
import { ProjectByOrgApi } from '@/api/setting'
import { buildRegionTree } from '@/utils/format'

export default function useArea(queryKey: string[]) {
  return useQuery(queryKey, async () => {
    const res: any = await ProjectByOrgApi.getArea()
    const nodes = []
    for (let i = 0; i < res.data.length; i++) {
      const { code, name, pcode, status } = res.data[i]
      nodes.push({
        id: +code,
        parentId: +pcode,
        title: name,
        key: +code,
        vale: +code,
        isLeaf: true,
        status,
      })
    }
    const invokeTree = buildRegionTree([...nodes], 1)
    return invokeTree

    return []
  })
}
