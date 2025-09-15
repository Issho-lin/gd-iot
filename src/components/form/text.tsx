import { TdWithCopy } from '@/components'
import cx from 'classnames'
import styles from './text.module.less'

const Text: React.FC<{ value?: string; style?: React.CSSProperties; className?: string }> = ({
  value,
  style,
  className,
}) => {
  return (
    <div className={cx(styles.ellipsis, className)} style={style}>
      <TdWithCopy>{value}</TdWithCopy>
    </div>
  )
}

export default Text
