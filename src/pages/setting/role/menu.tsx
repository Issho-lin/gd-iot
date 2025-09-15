import { useCallback, useMemo, useEffect } from 'react'
import { Tree } from 'antd'
import { buildTreeOffSpringMap, reconcileChildren, reconcileParent } from '@/utils/tree'
import type { TreeDataNode } from 'antd'

const AuthMenuTree: React.FC<{
  treeData: TreeDataNode[]
  onChange?: (data: any) => void
  checkedKeys?: any[]
  onCheck?: (key: any) => void
}> = ({ treeData, checkedKeys, onCheck, onChange }) => {
  const data = useMemo(() => {
    if (Array.isArray(treeData) && treeData.length > 0) {
      return buildTreeOffSpringMap(treeData)
    }
    return {}
  }, [treeData])

  const handleCheck = useCallback(
    ({ checked: keys }: any, { checked, node: { key } }: any) => {
      const { parent, children } = data[key]
      // 子节点自动选中
      const childrenValues = reconcileChildren(children, [])
      // 选中
      if (checked) {
        // 父节点自动选中
        const parentValues = reconcileParent(parent, [])
        const allKeys = [...new Set([...parentValues, ...childrenValues, ...keys])]
        onCheck?.(allKeys)
        // setSelectedKeys(allKeys)
      } else {
        // 取消
        // 子节点随着取消，父节点不动
        const allKeys = keys.filter((k: string) => !childrenValues.includes(k))
        onCheck?.(allKeys)
      }
    },
    [data, onCheck],
  )
  useEffect(() => {
    onChange?.(checkedKeys)
  }, [checkedKeys, onChange])

  return (
    <Tree
      checkable
      treeData={treeData}
      onCheck={handleCheck}
      checkedKeys={checkedKeys}
      checkStrictly
    />
  )
}

export default AuthMenuTree
