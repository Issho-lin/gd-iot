/*
 * @Author: liuyue
 * @Date: 2023-05-15 15:07:45
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-31 16:13:25
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Tabs } from 'antd'
import { useCallback, useState } from 'react'
import Association from './association'
import Device from './device'
import Main from '@/layouts/main'
import { Title } from '@components'
import { useTranslation } from 'react-i18next'
const Detail: React.FC = () => {
  const { t } = useTranslation('develop')
  //选中tabs
  const [activeKey, setActiveKey] = useState('association')
  const renderItems = useCallback(() => {
    const items = [
      {
        key: 'association',
        label: t('$关联列表$'),
        children: <Association activeKey={activeKey} />,
      },
      {
        key: 'device',
        label: t('$设备列表$'),
        children: <Device activeKey={activeKey} />,
      },
    ]
    return [...items]
  }, [activeKey, t])
  return (
    <Main>
      <Title />
      <Tabs items={renderItems()} activeKey={activeKey} onChange={(v) => setActiveKey(v)} />
    </Main>
  )
}
export default Detail
