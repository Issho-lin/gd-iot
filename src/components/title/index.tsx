/*
 * @Author: linqibin
 * @Date: 2023-05-15 09:18:28
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-18 16:13:30
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useUserResStore } from '@store/user'
import { Row } from 'antd'
import { useLocation } from 'react-router-dom'
import styles from './index.module.less'
import { useTranslation } from 'react-i18next'
interface IP {
  children?: React.ReactNode
  text?: string
}

const PageTitle: React.FC<IP> = ({ children, text }) => {
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const menuMap = useUserResStore((state) => state.menuMap)

  const { resName, enName } = menuMap.get(pathname) ?? {}

  return (
    <Row justify="space-between" style={{ marginBottom: 16 }}>
      <span className={styles.title}>
        {text ? text : i18n.language === 'zh_CN' ? resName : enName}
      </span>
      <Row align="middle" justify="end">
        {children}
      </Row>
    </Row>
  )
}
export default PageTitle
