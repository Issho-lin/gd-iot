/*
 * @Author: linqibin
 * @Date: 2023-05-04 18:11:08
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-21 16:35:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useLocation, useOutlet } from 'react-router-dom'
import { Layout as AntdLayout, theme } from 'antd'
import styles from './index.module.less'
import SubMenu from './subMenu'
import SubHeader from './subHeader'
import { useTranslation } from 'react-i18next'
import Cache from '@/utils/cache'
import { useState } from 'react'

const { Header, Content, Sider } = AntdLayout

const Layout: React.FC = () => {
  //获取路由
  const { pathname } = useLocation()

  const outlet = useOutlet()

  const [isExpand, setIsExpand] = useState(true)

  const {
    token: { colorBgContainer },
  } = theme.useToken()

  const headerStyle: React.CSSProperties = {
    width: '100%',
    height: 54,
    padding: 0,
    boxShadow: '4px 3px 11px 2px rgba(0, 0, 0, 0.04)',
  }

  const siderStyle: React.CSSProperties = {
    color: '#121212',
    backgroundColor: '#E5F0FF',
    overflow: 'auto',
    height: 'calc(100vh - 54px)',
    position: 'fixed',
    left: 0,
    top: 54,
    bottom: 0,
  }

  const contentStyle: React.CSSProperties = {
    height: 'calc(100vh - 54px)',
    width: isExpand ? 'calc(100vw - 230px)' : '100vw',
    overflow: 'auto',
    color: '#121212',
    background: colorBgContainer,
    position: 'absolute',
    top: 54,
    left: isExpand ? '230px' : 0,
  }

  const { i18n } = useTranslation()

  const onChangeLanguage = () => {
    const language = i18n.language === 'zh_CN' ? 'en_US' : 'zh_CN'
    i18n.changeLanguage(language).then(() => {
      window.location.reload()
      Cache.set('language', language)
    })
  }

  return (
    <AntdLayout hasSider style={{ height: '100vh' }}>
      <Header style={headerStyle}>
        <SubHeader onChangeLanguage={onChangeLanguage} />
      </Header>
      {pathname !== '/document' && (
        <AntdLayout className={styles['site-layout']}>
          <Sider style={siderStyle} width={isExpand ? 230 : 0}>
            <SubMenu />
          </Sider>
          <div
            className={isExpand ? 'expand' : 'hide'}
            onClick={() => {
              setIsExpand((p) => !p)
            }}
          />
          <Content style={contentStyle}>{outlet}</Content>
        </AntdLayout>
      )}

      {pathname === '/document' && (
        <Content
          style={{
            ...contentStyle,
            width: '100vw',
            left: 0,
          }}
        >
          {outlet}
        </Content>
      )}
    </AntdLayout>
  )
}
export default Layout
