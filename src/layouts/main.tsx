import styles from './main.module.less'

interface IP {
  children?: React.ReactNode
}

const Main: React.FC<IP> = ({ children }) => {
  return <div className={styles.main}>{children}</div>
}
export default Main
