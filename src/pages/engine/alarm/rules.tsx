/*
 * @Author: linqibin
 * @Date: 2023-05-17 14:48:51
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-21 15:02:42
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useColumn, useProduct } from '@hooks'
import { Button, FuncButton, Table } from '@components'
import { Form, Modal, Radio, Row } from 'antd'
import { useState, useMemo, useEffect, useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlarmApi } from '@/api/engine'
import { ruleColumns } from './const'
import { AddAlarmRules } from './add'
import { AlarmTriggerType } from '@/constans/alarm'
import styles from './rules.module.less'
import { useTranslation } from 'react-i18next'
interface IP {
  alarmConfigId: number
  visible: boolean
  productKey?: string
  productName?: string
  isEdit: boolean
}
const AlarmRules: React.FC<IP> = ({ alarmConfigId, visible, productKey, productName, isEdit }) => {
  const { t } = useTranslation('engine')
  const queryClient = useQueryClient()
  // 获取产品列表
  const { data: productList } = useProduct(['productList'])
  // 新增编辑弹窗标记
  const [showAdd, setShowAdd] = useState(false)
  // 新增编辑表单对象
  const [form] = Form.useForm()

  // 分页参数
  const [page, setPage] = useState({
    pageNum: 1,
    pageSize: 10,
  })
  // 合并参数
  const queryParams = useMemo(() => {
    return {
      alarmConfigId,
      ...page,
    }
  }, [alarmConfigId, page])

  // 获取告警规则列表
  const { isFetching, data: alarmRulePages } = useQuery(
    ['alarmRulePages', queryParams],
    async () => {
      const res = await AlarmApi.getAlarmRulePages(queryParams)
      return res.data
    },
  )

  // 主键id
  const [id, setId] = useState<number>()
  // 点击新增按钮
  const onAdd = () => {
    setShowAdd(true)
    form.setFieldsValue({
      productKey,
      productName,
    })
    setId(undefined)
  }
  // 新增编辑
  const { mutate: onSubmit, isLoading } = useMutation(
    ['addOrUpdateAlarmRule'],
    async (params: AlarmApi.ReqAddAlarmRule | AlarmApi.ReqEditAlarmRule) => {
      if ('id' in params && params.id) {
        // 编辑
        const res = await AlarmApi.editAlarmRule(params)
        return {
          code: res.code,
          type: 'edit',
        }
      }
      // 新增
      const res = await AlarmApi.addAlarmRule({
        alarmConfigId,
        ...params,
      })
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
        if (page.pageNum === 1 || type === 'edit') {
          queryClient.fetchQuery(['alarmRulePages', queryParams])
        } else {
          setPage((p) => ({
            ...p,
            pageNum: 1,
          }))
        }
      },
    },
  )
  // 点击编辑
  const onEdit = (record: AlarmApi.ResAlarmRule) => {
    console.log(record)
    setShowAdd(true)
    setId(record.id)
    form.setFieldsValue({
      alarmName: record.alarmName,
      alarmLevel: record.alarmLevel,
      productKey: record.productKey,
      productName: record.productName,
      did: record.did,
      propertyIdentifier:
        record.alarmTriggerType === AlarmTriggerType.PROPERTY_TRIGGER
          ? record.propertyIdentifier?.split('.')
          : undefined,
      eventIdentifier:
        record.alarmTriggerType === AlarmTriggerType.EVENT_TRIGGER
          ? record.propertyIdentifier?.split(',')
          : undefined,
      identifierName: record.identifierName,
      operator: record.operator,
      value: record.value,
      alarmStatus: record.alarmStatus,
      conditions: record.conditions?.map((item) => ({
        timeRange: item.timeRange,
      })),
      alarmTriggerType: record.alarmTriggerType,
      projectCode: record.projectCode,
      recoverRule: record?.recoverRule,
      recoverStrategy: record?.recoverStrategy,
      recoverValue: record.operator !== 'between' ? record?.recoverValue : undefined,
      'recoverValue-min':
        record.operator === 'between' ? record?.recoverValue?.split(',')?.[0] : undefined,
      'recoverValue-max':
        record.operator === 'between' ? record?.recoverValue?.split(',')?.[1] : undefined,
    })
  }
  // 删除
  const { mutate: onDelete } = useMutation(
    ['deleteAlarmRule'],
    async (params: { id: number }) => {
      return await AlarmApi.deleteAlarmRule({
        id: params.id,
      })
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        if (page.pageNum > 1 && alarmRulePages?.data.length === 1) {
          setPage((p) => ({
            ...p,
            pageNum: p.pageNum - 1,
          }))
        } else {
          queryClient.fetchQuery(['alarmRulePages', queryParams])
        }
      },
    },
  )
  //查看
  const [isView, setIsView] = useState(false)
  //   表格操作
  const onAction = (type: string, record: AlarmApi.ResAlarmRule) => {
    switch (type) {
      case 'edit':
        onEdit(record)
        break
      case 'view':
        onEdit(record)
        setIsView(true)
        break
      case 'delete':
        onDelete({
          id: record.id,
        })
        break
      default:
        break
    }
  }
  const [columns] = useColumn({
    columns: ruleColumns,
    actions: ['edit', 'delete', 'view'],
    fixed: 'right',
    width: 160,
    onClick: onAction,
    disabled: (item) => {
      return isEdit === false && item !== 'view'
    },
  })
  useEffect(() => {
    if (!visible) {
      setPage({
        pageNum: 1,
        pageSize: 10,
      })
    }
  }, [visible])
  useEffect(() => {
    if (visible) {
      queryClient.fetchQuery(['alarmRulePages', queryParams])
    }
  }, [queryClient, queryParams, visible])

  //告警策略
  const [ruleId, setRuleId] = useState<any>()
  const [strategy, setStrategy] = useState<string>('OR')
  useEffect(() => {
    if (alarmRulePages?.data?.length !== 0) {
      setStrategy(alarmRulePages?.data[0]?.alarmStrategy || 'OR')
      setRuleId(alarmRulePages?.data[0]?.ruleId)
    }
  }, [alarmRulePages?.data])
  useEffect(() => {
    if (!visible) {
      setRuleId(undefined)
      setStrategy('OR')
    }
  }, [visible])
  const onStrategyChange = useCallback(
    (e: any) => {
      if (!ruleId) return
      Modal.confirm({
        title:
          e.target.value === 'AND'
            ? t('$确定修改告警规则为满足所有条件？$')
            : t('$确定修改告警规则为满足任一条件？$'),
        onOk: async () => {
          const res = await AlarmApi.updateStrategy({
            ruleId: ruleId,
            strategy: e.target.value,
          })
          if (res.code === 200) {
            setStrategy(e.target.value)
          }
          return res.data
        },
      })
    },
    [ruleId],
  )
  return (
    <div className={styles.alarmRule}>
      <Row
        justify="space-between"
        style={{
          marginBottom: 16,
        }}
      >
        <div>
          <Radio.Group
            defaultValue={'OR'}
            value={strategy}
            onChange={onStrategyChange}
            disabled={!alarmRulePages?.data?.length || !isEdit}
          >
            <Radio value={'OR'}>{t('$满足任一条件$')}</Radio>
            <Radio value={'AND'}>{t('$满足所有条件$')}</Radio>
          </Radio.Group>
        </div>
        <FuncButton
          code={['add']}
          render={{
            add: (
              <Button type="primary" onClick={onAdd} disabled={!isEdit}>
                {t('$定义告警规则$')}
              </Button>
            ),
          }}
        />
      </Row>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={alarmRulePages?.data}
        pagination={{
          current: page.pageNum,
          pageSize: page.pageSize,
          total: alarmRulePages?.total,
        }}
        onPageChange={setPage}
        loading={isFetching}
        scroll={{
          x: 'max-content',
        }}
      />
      <AddAlarmRules
        id={id}
        visible={showAdd}
        onCancel={() => {
          setShowAdd(false)
          setIsView(false)
        }}
        form={form}
        onSubmit={onSubmit}
        confirmLoading={isLoading}
        productList={productList}
        isView={isView}
        strategy={strategy}
      />
    </div>
  )
}
export default AlarmRules
