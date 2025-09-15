/*
 * @Author: linqibin
 * @Date: 2023-05-25 17:23:17
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-11 14:12:02
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import cx from 'classnames'
import styles from './running.module.less'
import { AdapterStatus } from '@/constans/develop'

const AdapterStatusTd: React.FC<{
  status: string
  label: string
  opt?: { value: number; label: string }[]
}> = ({ status, label }) => {
  return (
    <span
      className={cx(styles.status, {
        [styles.grey]: status === AdapterStatus.STOP,
        [styles.yellow]: status === AdapterStatus.RETRYING,
        [styles.green]: status === AdapterStatus.RUNNING,
      })}
    >
      {label}
    </span>
  )
}
export default AdapterStatusTd
