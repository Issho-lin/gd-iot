/*
 * @Author: linqibin
 * @Date: 2023-05-08 11:38:41
 * @LastEditors: liuyue
 * @LastEditTime: 2023-07-13 16:55:38
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Table as AntdTable } from 'antd'
import type { TableProps } from 'antd'
import React, { useCallback } from 'react'
import { useMemo } from 'react'
import TdWithCopy from './copy'
import './index.less'
import { useTranslation } from 'react-i18next'
interface IP {
  onPageChange?: (page: Page) => void
}

const Table: React.FC<TableProps<any> & IP> = (props) => {
  const { t } = useTranslation('components')

  const columns = useMemo(() => {
    const init = props.columns
    return init?.map((item) => {
      const ellipsis = item.ellipsis ? { ellipsis: { showTitle: false } } : {}
      return {
        ...item,
        dataIndex: item.key,
        ...ellipsis,
        render: (text: string, record: any, index: number) => {
          const content: any = item.render ? item.render(text, record, index) : text
          const renderContent = typeof content !== 'number' && !content ? '--' : content
          if (React.isValidElement(content) || !ellipsis.ellipsis) {
            return renderContent
          }
          return <TdWithCopy padding={32}>{renderContent}</TdWithCopy>
        },
      }
    })
  }, [props.columns])

  const setRowClassName = useCallback((_record: any, index: any) => {
    let className = ''
    className = index % 2 === 0 ? 'oddRow' : 'evenRow'
    return className
  }, [])

  return (
    <AntdTable
      // scroll={{ x: 'max-content' }}
      {...props}
      columns={columns}
      rowClassName={setRowClassName}
      onChange={(page, ...rest) => {
        props.onPageChange?.({
          pageNum: page.current ?? 1,
          pageSize: page.pageSize ?? 10,
        })
        props.onChange?.(page, ...rest)
      }}
      pagination={
        props.pagination
          ? {
              showTotal: (n: number) => `${t('$共$')} ${n} ${t('$条$')}`,
              pageSizeOptions: ['10', '20', '50', '100'],
              showSizeChanger: true,
              ...props.pagination,
            }
          : false
      }
    />
  )
}
export default Table
