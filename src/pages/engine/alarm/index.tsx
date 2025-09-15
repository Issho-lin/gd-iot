/*
 * @Author: linqibin
 * @Date: 2023-05-15 18:07:06
 * @LastEditors: liuyue
 * @LastEditTime: 2024-07-09 17:45:33
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { FuncButton, Title, Table } from '@components'
import { useColumn, useProduct } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Form } from 'antd'
import { AlarmApi } from '@/api/engine'
import SearchForm from './search'
import { _columns } from './const'
import { AddAlarmConfig, AddAlarmRules } from './add'
import Detail from './detail'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
const AlarmConfig: React.FC = () => {
  const { t } = useTranslation('engine')
  const queryClient = useQueryClient()
  // 获取产品列表
  const { data: productList } = useProduct(['productList'])
  //   分页参数
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  // 搜索参数
  const [searchParams, setSearchParams] = useState({})

  // 合并参数
  const queryParams = useMemo(() => {
    return {
      ...page,
      ...searchParams,
    }
  }, [page, searchParams])
  //   获取账号列表
  const { isFetching, data: alarmConfigPages } = useQuery(
    ['alarmConfigPages', queryParams],
    async () => {
      const res = await AlarmApi.getAlarmConfigPages(queryParams)
      return res.data
    },
  )

  // 新增编辑弹窗标记
  const [showAdd, setShowAdd] = useState(false)
  // 新增编辑表单对象
  const [form] = Form.useForm()
  // 告警配置id
  const [id, setId] = useState<number>()

  // 点击新增按钮
  const onAdd = () => {
    setShowAdd(true)
    setId(undefined)
  }
  // 新增编辑告警配置
  const { mutate, isLoading } = useMutation(
    ['addOrUpdateAlarmConfig'],
    async (params: AlarmApi.ReqAddAlarmConf | AlarmApi.ReqUpdateAlarmConf) => {
      if ('id' in params && params.id) {
        // 编辑
        const res = await AlarmApi.updateAlarmConfig(params)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await AlarmApi.addAlarmConfig(params)
      return {
        code: res.code,
        type: 'add',
      }
    },
    {
      onSuccess: ({ code, type }) => {
        if (code !== 200) {
          return
        }
        setShowAdd(false)
        if (type === 'edit' || page.pageNum === 1) {
          queryClient.fetchQuery(['alarmConfigPages', queryParams])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )

  // 删除告警配置
  const { mutate: onDelete } = useMutation(
    ['deleteAlarmConfig'],
    async (params: { id: number }) => {
      return await AlarmApi.deleteAlarmConfig(params)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && alarmConfigPages?.data.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['alarmConfigPages', queryParams])
        }
      },
    },
  )

  // 点击编辑
  const onEdit = (record: AlarmApi.ResAlarmConfig) => {
    setId(record.id)
    setShowAdd(true)
    form.setFieldsValue({
      configName: record.configName,
      productKey: record.productKey,
      configDesc: record.configDesc,
      productName: record.productName,
    })
  }

  // 查看详情标记
  const [showDetail, setShowDetail] = useState(false)
  const [isEdit, setIsEdit] = useState(true)
  // 详情基础信息表单
  const [detailForm] = Form.useForm()

  // 查看告警配置
  const { mutate: onDetail } = useMutation(
    ['alarmConfigDetail'],
    async (params: { id: number }) => {
      const res = await AlarmApi.getAlarmConfigDetail(params)
      const { code, data } = res
      if (code === 200) {
        detailForm.setFieldsValue({
          configName: data.configName,
          productName: data.productName,
          configDesc: data.configDesc,
          createTime: dayjs(data.createTime).format('YYYY-MM-DD HH:mm:ss'),
        })
      }
      return data
    },
  )

  // 定义告警规则弹窗标记
  const [showRule, setShowRule] = useState(false)
  // 定义告警规则表单对象
  const [ruleForm] = Form.useForm()
  // 定义告警规则
  const { mutate: onSubmitRule, isLoading: ruleLoading } = useMutation(
    ['addAlarmRule'],
    async (params: AlarmApi.ReqAddAlarmRule) => {
      if (!id) {
        return
      }
      // 新增
      return await AlarmApi.addAlarmRule({
        ...params,
        alarmConfigId: id,
      })
    },
    {
      onSuccess: (res) => {
        if (res?.code === 200) {
          setShowRule(false)
        }
      },
    },
  )
  //查看
  const [isView, setIsView] = useState(false)
  const [strategy, setStrategy] = useState<string>('OR')

  // 表格操作集合
  const onAction = (type: string, record: AlarmApi.ResAlarmConfig) => {
    switch (type) {
      case 'edit':
        onEdit(record)
        break
      case 'view':
        onEdit(record)
        setIsView(true)
        break
      case 'detail':
        setId(record.id)
        setShowDetail(true)
        onDetail({
          id: record.id,
        })
        detailForm.setFieldsValue({
          productKey: record.productKey,
          productName: record.productName,
        })
        setIsEdit(record.isEdit)
        break
      case 'delete':
        onDelete({
          id: record.id,
        })
        break
      case 'rule':
        setShowRule(true)
        setId(record.id)
        setStrategy(record?.alarmStrategy || 'OR')
        ruleForm.setFieldsValue({
          productKey: record.productKey,
          productName: record.productName,
        })
        break
      default:
        break
    }
  }
  // 表格配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['detail', 'edit', 'delete', 'rule', 'view'],
    onClick: onAction,
    fixed: 'right',
    width: 160,
    deleteTip: (record: AlarmApi.ResAlarmConfig) => {
      return `${t('$确认删除$')}【${record.configName}】${t('$吗$')}`
    },
    render: {
      rule: () => <a>{t('$定义告警规则$')}</a>,
    },
    disabled: (item, record: any) => {
      return record?.isEdit === false && item !== 'detail' && item !== 'view'
    },
  })
  return (
    <Main>
      <Title>
        <SearchForm
          onSearch={(v) => {
            setPage((p) => ({
              ...p,
              pageNum: 1,
            }))
            setSearchParams(v)
            queryClient.fetchQuery(['alarmConfigPages', queryParams])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={alarmConfigPages?.data}
        loading={isFetching}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: alarmConfigPages?.total,
        }}
        onPageChange={setPage}
      />
      <AddAlarmConfig
        id={id}
        form={form}
        visible={showAdd}
        onCancel={() => {
          setShowAdd(false)
          setIsView(false)
        }}
        onSubmit={mutate}
        productList={productList}
        confirmLoading={isLoading}
        isView={isView}
      />
      <Detail
        form={detailForm}
        visible={showDetail}
        isEdit={isEdit}
        onClose={() => {
          setShowDetail(false)
          setIsEdit(true)
        }}
        id={id as number}
      />
      <AddAlarmRules
        visible={showRule}
        onCancel={() => {
          setShowRule(false)
        }}
        form={ruleForm}
        onSubmit={onSubmitRule}
        confirmLoading={ruleLoading}
        productList={productList}
        strategy={strategy}
      />
    </Main>
  )
}
export default AlarmConfig
