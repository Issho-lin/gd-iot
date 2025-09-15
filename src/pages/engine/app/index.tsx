/*
 * @Author: liuyue
 * @Date: 2024-03-27 14:59:15
 * @LastEditors: liuyue
 * @LastEditTime: 2024-03-27 16:34:34
 * @Description: 第三方应用订阅
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Tabs } from 'antd'
import { useCallback, useState } from 'react'
import App from './app'
import Main from '@/layouts/main'
import { Title } from '@components'
import styles from './index.module.less'
import Config from './config'
import { useTranslation } from 'react-i18next'
const Detail: React.FC = () => {
  const { t } = useTranslation('engine')
  //选中tabs
  const [activeKey, setActiveKey] = useState('app')
  const renderItems = useCallback(() => {
    const items = [
      {
        key: 'app',
        label: t('$应用订阅$'),
        children: <App />,
      },
      {
        key: 'device',
        label: t('$应用订阅配置$'),
        children: <Config />,
      },
    ]
    return [...items]
  }, [])
  return (
    <Main>
      <div className={styles.app}>
        <Title />
        <Tabs items={renderItems()} activeKey={activeKey} onChange={(v) => setActiveKey(v)} />
      </div>
    </Main>
  )
}
export default Detail
