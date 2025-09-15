/*
 * @Author: linqibin
 * @Date: 2023-05-08 17:01:24
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-08 17:36:10
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useState } from 'react'
import cx from 'classnames'
import styles from './filter.module.less'

type PropsType = {
  filters: Options[]
  onConfirm?: (v: Options) => void
  value?: React.Key
}

const TableFilter: React.FC<PropsType> = ({ filters, onConfirm, value }) => {
  const [filter, setFilter] = useState<React.Key>(-1)

  const handleClick = useCallback(
    (item: Options) => {
      if (value === undefined) {
        setFilter(item.value)
      }
      onConfirm?.({
        value: item.value,
        label: item.label,
      })
    },
    [onConfirm, value],
  )

  return (
    <>
      <ul className={styles['filter-list']}>
        {filters?.map((item) => (
          <li
            value={item.value}
            onClick={() => handleClick(item)}
            key={item.value}
            className={cx(styles['filter-item'], {
              [styles.active]: value !== undefined ? value === item.value : filter === item.value,
            })}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </>
  )
}
export default TableFilter
