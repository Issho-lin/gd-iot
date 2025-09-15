/*
 * @Author: liuyue
 * @Date: 2023-05-15 15:07:45
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-15 16:53:19
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Tabs } from 'antd'
import { useCallback, useState } from 'react'
import Configuration from './configuration'
import Main from '@/layouts/main'
import { Title } from '@components'
import { useTranslation } from 'react-i18next'
const Detail: React.FC = () => {
  const { t } = useTranslation('monitoring')
  //选中tabs
  const [activeKey, setActiveKey] = useState('configuration')
  const renderItems = useCallback(() => {
    const items = [
      {
        key: 'configuration',
        label: t('$告警记录$'),
        children: <Configuration activeKey={activeKey} />,
      },
      {
        key: 'offline',
        label: t('$离线告警$'),
        children: <Configuration activeKey={activeKey} />,
      },
    ]
    return [...items]
  }, [activeKey])
  return (
    <Main>
      <Title />
      <Tabs items={renderItems()} activeKey={activeKey} onChange={(v) => setActiveKey(v)} />
    </Main>
  )
}
export default Detail
