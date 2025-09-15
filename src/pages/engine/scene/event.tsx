/*
 * @Author: linqibin
 * @Date: 2023-05-23 17:40:01
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-09 14:29:04
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import type { CommonApi } from '@api'
import { Cascader, Col, Select } from 'antd'
import SpecsItem from './specsItem'
import { useContext, useEffect, useMemo, useState } from 'react'
import { DataType } from '@/constans/model'
import { Context } from './context'
import { reconcileElement } from '../components/utils'
import { getConditionSymbolOptions } from '../components/const'
import { useTranslation } from 'react-i18next'
export type ValueType = {
  identifier?: string
  identifierName?: string
  /** ab.c */
  outputDataIdentifier?: string
  dataIdentifierName?: string
  operator?: string
  value?: string
  valueName?: string
}
export interface IP {
  value?: ValueType
  onChange?: (value: ValueType) => void
  eventList?: Options<CommonApi.ElEventType>[]
  type: 'TRIGGER' | 'ACTION' | 'CONDITION'
}
const EventSelect: React.FC<IP> = ({ value, eventList, onChange, type }) => {
  const { t } = useTranslation('engine')
  const { ruleCode } = useContext(Context)
  // 输出参数数据列表
  const [outputData, setOutputData] = useState<Options[]>([])
  // 选择事件
  const onEventChange = (v: string, opt: Options<CommonApi.ElEventType>) => {
    onChange?.({
      identifier: v,
      identifierName: opt.label,
      outputDataIdentifier: undefined,
      dataIdentifierName: undefined,
      operator: undefined,
      value: undefined,
      valueName: undefined,
    })
    const { extra } = opt
    if (!extra) {
      return
    }
    const noSupportType = [
      DataType.RAW,
      DataType.TEXT,
      DataType.STRUCT,
      DataType.ARRAY,
      DataType.DATE,
    ]
    setOutputData(
      extra.outputData
        .filter((item: any) => !noSupportType.includes(item.dataType?.type) && type === 'TRIGGER')
        .map((item) => ({
          label: item.name,
          value: item.identifier,
          extra: item,
        })),
    )
  }

  // 属性数据类型
  const [dataType, setDataType] = useState<DataType>()
  const [limitProps, setLimitProps] = useState<any>()
  //   选择输出参数
  const onOutputChange = (v: string[], opt: Options<CommonApi.ElEventType['outputData']>[]) => {
    onChange?.({
      ...value,
      outputDataIdentifier: v.join('.'),
      dataIdentifierName: opt.map((item) => item.label).join('/'),
      operator: undefined,
      value: undefined,
      valueName: undefined,
    })
    const curItem = opt[opt.length - 1]
    const { extra } = curItem as any
    if (!extra) {
      return
    }
    const data = extra.dataType ?? extra
    setDataType(data.type?.toUpperCase())
    if (!Array.isArray(data.specs)) {
      setLimitProps(data.specs)
    }
  }
  //   选择对比策略
  const onOperatorChange = (v: string) => {
    onChange?.({
      ...value,
      operator: v,
      value: undefined,
      valueName: undefined,
    })
  }
  // 输入/选择对比值
  const onValueChange = (v: any, opt: any) => {
    onChange?.({
      ...value,
      value: v,
      valueName: opt ? opt.label : v,
    })
  }
  const [isInit, setInInit] = useState(true)

  // 编辑时触发初始化SpecsItem组件
  useEffect(() => {
    if (!ruleCode) {
      return
    }
    if (!isInit) {
      return
    }
    if (!value?.identifier || !eventList?.length) {
      return
    }
    const eventItem = eventList.find((item) => item.value === value.identifier)?.extra
    if (!eventItem) {
      return
    }
    setInInit(false)
    const outputList = eventItem.outputData
      .filter((item) => {
        return item.dataType?.type !== DataType.RAW && type === 'TRIGGER'
      })
      .map((item) => ({
        label: item.name,
        value: item.identifier,
        extra: item,
      }))
    setOutputData(outputList)
    const current = reconcileElement(value.identifier.split('.'), outputList)
    setDataType(current.dataType)
    setLimitProps(current.limitProps)
  }, [eventList, isInit, ruleCode, type, value?.identifier])

  // 对比策略选项
  const ConditionSymbolOpts = useMemo(() => {
    return getConditionSymbolOptions(dataType)
  }, [dataType])
  return (
    <>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <Select
          placeholder={t('$选择事件名称$')}
          value={value?.identifier}
          onChange={onEventChange as any}
          options={eventList}
          style={{
            width: 190,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Col>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <Cascader
          placeholder={t('$选择事件出参$')}
          value={value?.outputDataIdentifier?.split(',')}
          onChange={onOutputChange as any}
          options={outputData}
          style={{
            width: 190,
          }}
        />
      </Col>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <Select
          placeholder={t('$选择对比策略$')}
          options={ConditionSymbolOpts}
          value={value?.operator}
          onChange={onOperatorChange}
          style={{
            width: 190,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Col>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <SpecsItem
          width={190}
          dataType={dataType}
          limitProps={limitProps}
          value={value?.value}
          onChange={onValueChange}
          operator={value?.operator}
        />
      </Col>
    </>
  )
}
export default EventSelect
