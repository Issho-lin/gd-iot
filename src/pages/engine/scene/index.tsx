/*
 * @Author: linqibin
 * @Date: 2023-05-15 18:06:02
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-28 15:31:37
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Main from '@/layouts/main'
import { FuncButton, Title, Table } from '@components'
import { useColumn, useProduct } from '@hooks'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { SceneApi } from '@/api/engine'
import { Form } from 'antd'
import SearchForm from './search'
import { _columns } from './const'
import AddSceneRules from './add'
import { Context } from './context'
import { ActiveStatus } from '@/constans/status'
import { useTranslation } from 'react-i18next'
const SceneLinkage: React.FC = () => {
  const { t } = useTranslation('engine')
  const queryClient = useQueryClient()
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
  const { isFetching, data: sceneRulePages } = useQuery(
    ['sceneRulePages', queryParams],
    async () => {
      const res = await SceneApi.getSceneRulePages(queryParams)
      return res.data
    },
  )
  // 新增编辑弹窗标记
  const [visible, setVisible] = useState(false)
  // 规则编号
  const [ruleCode, setRuleCode] = useState<string>()
  // 规则状态
  const [status, setStatus] = useState<`${ActiveStatus}`>()
  // 新增编辑表单对象
  const [form] = Form.useForm()
  // 点击新增
  const onAdd = () => {
    setVisible(true)
    setRuleCode(undefined)
    setStatus(undefined)
  }
  // 点击编辑
  const onEdit = async (record: SceneApi.ResSceneRule) => {
    setVisible(true)
    // 获取规则详情
    const res = await SceneApi.getSceneRuleDetail({
      ruleCode: record.code,
    })
    if (res.data) {
      setRuleCode(record.code)
      const { data } = res
      setStatus(data.status)
      form.setFieldsValue({
        ruleName: data.ruleName,
        ruleDesc: data.ruleDesc,
        triggers: data.triggers?.map((item) => {
          const productKey = item.deviceTrigger?.productKey
          const hasProduct = productList?.find((p) => p.value === productKey)
          console.log(productKey, hasProduct)
          if (!hasProduct) {
            return {
              trigger: {
                ...item,
                deviceTrigger: {
                  ...item.deviceTrigger,
                  productKey: undefined,
                  did: undefined,
                  deviceNumber: undefined,
                  propertyTrigger: undefined,
                  eventTrigger: undefined,
                },
              },
            }
          }
          return {
            trigger: item,
          }
        }),
        actions: data.actions?.map((item) => {
          const productKey = item.deviceAction?.productKey
          const hasProduct = productList?.find((p) => p.value === productKey)
          if (!hasProduct) {
            return {
              action: {
                ...item,
                deviceAction: {
                  ...item.deviceAction,
                  productKey: undefined,
                  did: undefined,
                  deviceNumber: undefined,
                  propertyAction: undefined,
                  eventAction: undefined,
                  serviceAction: undefined,
                },
                messageNoticeAction: {
                  ...item.messageNoticeAction,
                },
              },
            }
          }
          return {
            action: item,
          }
        }),
        conditions: data.conditions?.map((item) => {
          const productKey = item.devicePropertyCondition?.productKey
          const hasProduct = productList?.find((p) => p.value === productKey)
          if (!hasProduct) {
            return {
              condition: {
                ...item,
                deviceCondition: {
                  ...item.devicePropertyCondition,
                  productKey: undefined,
                  did: undefined,
                  deviceNumber: undefined,
                  propertyFilter: undefined,
                },
              },
            }
          }
          return {
            condition: item,
          }
        }),
      })
    }
  }

  // 启用/禁用
  const { mutate: onInvoke } = useMutation(
    ['invokeSceneRule'],
    async (params: SceneApi.ReqInvokeSceneRule) => {
      return await SceneApi.invokeSceneRule(params)
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          queryClient.fetchQuery(['sceneRulePages', queryParams])
        }
      },
    },
  )
  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteSceneRule'],
    async (params: SceneApi.ReqDeleteSceneRule) => {
      return await SceneApi.deleteSceneRule(params)
    },
    {
      onSuccess: ({ code }) => {
        if (code === 200) {
          if (page.pageNum > 1 && sceneRulePages?.data.length === 1) {
            setPage((p) => ({
              ...p,
              pageNum: p.pageNum - 1,
            }))
          } else {
            queryClient.fetchQuery(['sceneRulePages', queryParams])
          }
        }
      },
    },
  )

  //查看
  const [isView, setIsView] = useState(false)

  // 表格操作
  const onAction = (type: string, record: SceneApi.ResSceneRule) => {
    switch (type) {
      case 'edit':
        onEdit(record)
        break
      case 'view':
        onEdit(record)
        setIsView(true)
        break
      case 'invoke':
        onInvoke({
          ruleCode: record.code,
          status:
            record.ruleStatus === ActiveStatus.ACTIVE ? ActiveStatus.INACTIVE : ActiveStatus.ACTIVE,
        })
        break
      case 'delete':
        onDelete({
          ruleCode: record.code,
        })
        break
      default:
        break
    }
  }
  // 表格配置
  const [columns] = useColumn({
    columns: _columns,
    actions: ['edit', 'delete', 'invoke', 'view'],
    onClick: onAction,
    fixed: 'right',
    width: 160,
    deleteTip: (record) => {
      return `${t('$确认删除$')}【${record.ruleName}】${t('$吗$')}`
    },
    render: {
      invoke: (record: SceneApi.ResSceneRule) => {
        return <a>{record.ruleStatus === ActiveStatus.ACTIVE ? t('$禁用$') : t('$启用$')}</a>
      },
    },
    disabled: (item, record: any) => {
      // 运行中 不能删除
      return (
        (record.ruleStatus === ActiveStatus.ACTIVE && (item === 'delete' || item === 'edit')) ||
        (record?.isEdit === false && item !== 'view')
      )
    },
  })

  // 新增编辑
  const { mutate, isLoading } = useMutation(
    ['addOrEditSceneRule'],
    async (params: SceneApi.ReqAddSceneRule | SceneApi.ReqEditSceneRule) => {
      if ('ruleCode' in params && params.ruleCode) {
        const res = await SceneApi.editSceneRule(params)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      const res = await SceneApi.addSceneRule(params)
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
        setVisible(false)
        form.resetFields()
        if (page.pageNum === 1 || type === 'edit') {
          queryClient.fetchQuery(['sceneRulePages', queryParams])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )
  const onSubmit = (value: any) => {
    console.log(value)
    mutate({
      ...value,
      ruleCode,
    })
  }
  const ctxValue = useMemo(
    () => ({
      ruleCode,
    }),
    [ruleCode],
  )
  if (visible) {
    return (
      <Context.Provider value={ctxValue}>
        <AddSceneRules
          form={form}
          status={status}
          confirmLoading={isLoading}
          onSubmit={onSubmit}
          isView={isView}
          onCancel={() => {
            setVisible(false)
            form.resetFields()
            setIsView(false)
          }}
        />
      </Context.Provider>
    )
  }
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
            queryClient.fetchQuery(['sceneRulePages', queryParams])
          }}
        />
        <FuncButton code={['add']} onClick={onAdd} />
      </Title>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={sceneRulePages?.data}
        loading={isFetching}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: sceneRulePages?.total,
        }}
        onPageChange={setPage}
      />
    </Main>
  )
}
export default SceneLinkage
