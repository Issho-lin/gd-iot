/*
 * @Author: linqibin
 * @Date: 2023-05-09 14:46:39
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-11 14:33:35
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useMemo } from 'react'
import { TreeSelect } from 'antd'
import { buildTreeOffSpringMap, reconcileChildren, reconcileParent } from '@/utils/tree'
import type { TreeDataNode } from 'antd'

const AuthOrgTree: React.FC<{
  treeData: TreeDataNode[]
  onChange?: (keys: any) => void
  value?: any[]
  placeholder?: string
}> = ({ treeData, onChange, value, placeholder }) => {
  const data = useMemo(() => {
    if (Array.isArray(treeData) && treeData.length > 0) {
      return buildTreeOffSpringMap(treeData)
    }
    return {}
  }, [treeData])

  const handleChange = useCallback(
    (values: any[], _labelList: React.ReactNode[], extra: any) => {
      try {
        const { triggerValue, checked } = extra
        if (checked) {
          const { parent, children } = data[triggerValue]
          const parentValues = reconcileParent(parent, [])
          const childrenValues = reconcileChildren(children, [])
          onChange?.(
            values.filter((item: { value: any }) => {
              return !parentValues.includes(item.value) && !childrenValues.includes(item.value)
            }),
          )
        } else {
          onChange?.(values)
        }
      } catch (err) {}
    },
    [data, onChange],
  )

  return (
    <TreeSelect
      treeCheckable
      treeCheckStrictly
      treeData={treeData}
      onChange={handleChange}
      value={value}
      multiple
      treeNodeFilterProp="title"
      placeholder={placeholder}
    />
  )
}
export default AuthOrgTree
