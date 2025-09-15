import React, { useMemo } from 'react'
import { Dropdown } from 'antd'
import { Icon } from '@/components'
import styles from './series.module.less'

const ButtonSeries: React.FC<{
  showCount?: number
  children?: React.ReactNode
}> = ({ children, showCount = 2 }) => {
  const length = React.Children.toArray(children).length
  const items = useMemo(() => {
    return React.Children.toArray(children)
      .filter((child, index) => {
        return React.isValidElement(child) && index >= 2
      })
      .map((item, index) => ({
        key: index,
        label: item,
      }))
  }, [children])

  if (length > showCount) {
    return (
      <div className={styles['button-series']}>
        {React.Children.map(children, (child, index) => {
          if (index < showCount) {
            return child
          }
          return null
        })}
        <Dropdown overlayClassName="button-series-overlay" menu={{ items }}>
          <span className={styles['overlay-title']}>
            <Icon name="overflow" size={20} />
          </span>
        </Dropdown>
      </div>
    )
  }

  return <div className={styles['button-series']}>{children}</div>
}
export default ButtonSeries
