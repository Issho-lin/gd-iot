/*
 * @Author: liuyue
 * @Date: 2024-12-25 09:25:02
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:21:03
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import cx from 'classnames'
import styles from './point.module.less'

const PointStatus: React.FC<{
  color?: string
  label?: string
  opt?: { value: number; label: string }[]
}> = ({ color, label }) => {
  return <span className={cx(styles.status, styles[color])}>{label}</span>
}
export default PointStatus
