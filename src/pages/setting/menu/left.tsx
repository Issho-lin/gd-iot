/*
 * @Author: linqibin
 * @Date: 2023-05-10 08:38:46
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-10 16:38:15
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useEffect, useCallback } from 'react'
import { Tree } from 'antd'
import cx from 'classnames'
import type { DataNode } from 'antd/es/tree'
import styles from './left.module.less'

interface IP {
  treeData?: DataNode[]
  onChange?: (key: React.Key) => void
  title?: string
}

const LeftTree: React.FC<IP> = ({ treeData, onChange, title }) => {
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([])

  const onSelect = useCallback((keys: React.Key[]) => {
    if (!keys.length) {
      return
    }
    setSelectedKeys(keys)
  }, [])

  useEffect(() => {
    onChange?.(selectedKeys[0])
  }, [onChange, selectedKeys])

  // 默认取第一个
  useEffect(() => {
    if (!title && !selectedKeys.length && treeData?.length) {
      setSelectedKeys([treeData[0].key])
    }
  }, [selectedKeys, treeData, title])

  return (
    <div className={cx(styles['left-layout-tree'])} style={{ paddingTop: !title ? 27 : 0 }}>
      {title && (
        <div
          className={cx(styles.all, { [styles.active]: !selectedKeys.length })}
          onClick={() => {
            setSelectedKeys([])
          }}
        >
          {title}
        </div>
      )}
      {!!treeData?.length && (
        <Tree
          treeData={treeData}
          onSelect={onSelect}
          selectedKeys={selectedKeys}
          defaultExpandAll={true}
        />
      )}
    </div>
  )
}
export default LeftTree
