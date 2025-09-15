/*
 * @Author:liuyue
 * @Date: 2023-05-15 15:05:50
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-06 16:40:46
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useMemo } from 'react'
import { Table } from '@components'
import { useColumn } from '@hooks'
import { useQuery } from '@tanstack/react-query'
import { appcolumns } from './const'
import { AppApi } from '@/api/engine'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
const App: React.FC<{
  productKey: number
  productStatus: string
}> = ({ productKey, productStatus }) => {
  const { t } = useTranslation('device')
  const navigateTo = useNavigate()
  // 列表
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  const params = useMemo(() => {
    return {
      ...page,
      productKey: productKey,
    }
  }, [page, productKey])

  // 获取列表
  const { isFetching, data: appList } = useQuery(['appList', params], async () => {
    if (!productKey) return
    const res = await AppApi.getServerSubscribePage(params)
    return res.data
  })
  const gotoAddApp = () => {
    if (productStatus === 'UNPUB') return
    navigateTo(`/rule-engine/app?productKey=${productKey}`)
  }

  // 表格操作事件
  const onAction = (type: string, record: any) => {
    switch (type) {
      case 'gotoEdit':
        navigateTo(`/rule-engine/app?ids=${record?.ids}&productKey=${record?.productKey}`)
        break
      default:
        break
    }
  }

  // 表格操作栏配置
  const [columns] = useColumn({
    columns: appcolumns,
    actions: ['gotoEdit'],
    onClick: onAction,
    fixed: 'right',
    width: 100,
  })
  return (
    <Table
      rowKey="did"
      columns={columns}
      dataSource={appList?.records}
      pagination={{
        current: page.pageNum,
        pageSize: page.pageSize,
        total: appList?.total,
      }}
      onPageChange={setPage}
      loading={isFetching}
      locale={{
        emptyText: (
          <div
            onClick={gotoAddApp}
            style={{
              cursor: productStatus === 'UNPUB' ? 'default' : 'pointer',
            }}
          >
            {productStatus === 'UNPUB' ? (
              t('$暂无订阅$')
            ) : (
              <span>
                {' '}
                {t('$暂无订阅，$')}
                <span
                  style={{
                    color: 'blue',
                  }}
                >
                  {t('$新增订阅$')}
                </span>
              </span>
            )}
          </div>
        ),
      }}
    />
  )
}
export default App
