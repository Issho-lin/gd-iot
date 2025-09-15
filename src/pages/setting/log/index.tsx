/*
 * @Author: linqibin
 * @Date: 2023-05-08 09:02:05
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-18 16:56:24
 * @Description: 操作日志
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { useState, useMemo } from 'react'
import { Table, Title } from '@components'
import { useColumn } from '@hooks'
import { LogApi } from '@/api/setting'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Form } from 'antd'
import SearchForm from './search'
import { _columns } from './const'
import Detail from './detail'

const Log: React.FC = () => {
  const queryClient = useQueryClient()
  // 分页参数
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  // 搜索参数
  const [searchParams, setSearchParams] = useState({})
  // 合并参数
  const params = useMemo(() => {
    return {
      ...page,
      ...searchParams,
    }
  }, [page, searchParams])
  // 获取列表
  const { isFetching, data: logList } = useQuery(['logList', params], async () => {
    const res = await LogApi.getLogPages(params)
    return res.data
  })

  // 详情弹窗标记
  const [showDetail, setShowDetail] = useState(false)
  // 详情表单对象
  const [detailForm] = Form.useForm()

  // 表格操作事件
  const onAction = (type: string, record: LogApi.ResLog) => {
    console.log(type)
    if (type === 'detail') {
      setShowDetail(true)
      detailForm.setFieldsValue({
        request: record.request,
        response: record.response,
      })
    }
  }
  // 表格操作栏配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['detail'],
    onClick: onAction,
    fixed: 'right',
    width: 120,
  })
  return (
    <Main>
      <Title>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({ ...p, pageNum: 1 }))
            setSearchParams(v)

            queryClient.fetchQuery(['logList', params])
          }}
        />
      </Title>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={logList?.data}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: logList?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
      />
      <Detail form={detailForm} visible={showDetail} onCancel={() => setShowDetail(false)} />
    </Main>
  )
}
export default Log
