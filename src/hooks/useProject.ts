/*
 * @Author: linqibin
 * @Date: 2023-05-26 11:54:32
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-17 16:51:30
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { ProjectApi } from '@/api/setting'
import { useQuery } from '@tanstack/react-query'

export default function useProject(queryKey: string[], isAll?: any) {
  return useQuery(queryKey, async () => {
    const api = !isAll ? ProjectApi.getProjectList() : ProjectApi.getAllProjectList()
    const res = await api
    const { data } = res
    if (Array.isArray(data)) {
      return data.map((item) => ({
        label: item.projectName,
        value: item.projectId,
        extra: item.projectCode,
      }))
    }
    return []
  })
}
