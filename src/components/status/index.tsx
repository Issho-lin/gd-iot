/*
 * @Author: linqibin
 * @Date: 2023-05-25 17:23:17
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-04 15:40:18
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import cx from 'classnames'
import styles from './index.module.less'

const Status: React.FC<{
  status: string
  label?: string
  opt?: { value: number; label: string }[]
  statusStyleMap?: any
}> = ({ status, label, statusStyleMap }) => {
  const statusStyle = {
    [styles.green]: statusStyleMap.green?.includes(status),
    [styles.grey]: statusStyleMap.grey?.includes(status),
    [styles.red]: statusStyleMap.red?.includes(status),
    [styles.yellow]: statusStyleMap.yellow?.includes(status),
    [styles.blue]: statusStyleMap.purple?.includes(status),
  }
  return <span className={cx(styles.status, statusStyle)}>{label || '--'}</span>
}
export default Status
