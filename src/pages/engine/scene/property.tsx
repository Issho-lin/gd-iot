/*
 * @Author: linqibin
 * @Date: 2023-05-23 16:28:12
 * @LastEditors: liuyue
 * @LastEditTime: 2024-06-21 17:57:34
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import type { DataType } from '@/constans/model'
import type { CommonApi } from '@api'
import { Cascader, Col, InputNumber, Select } from 'antd'
import { useContext, useEffect, useMemo, useState } from 'react'
import SpecsItem from './specsItem'
import { Context } from './context'
import { reconcileElement } from '../components/utils'
import { getConditionSymbolOptions } from '../components/const'
import { useTranslation } from 'react-i18next'
export type ValueType = {
  /** ab.c */
  identifier?: string
  identifierName?: string
  operator?: string
  value?: string
  valueName?: string
  delayTime?: number
}
export interface IP {
  value?: ValueType
  onChange?: (value: ValueType) => void
  propertyList?: Options<CommonApi.ElPropertyType>[]
  type: 'TRIGGER' | 'ACTION' | 'CONDITION'
}
const PropertySelect: React.FC<IP> = ({ value, propertyList, onChange, type }) => {
  const { t } = useTranslation('engine')
  const { ruleCode } = useContext(Context)
  // 属性数据类型
  const [dataType, setDataType] = useState<DataType>()
  const [limitProps, setLimitProps] = useState<any>()
  // 选择属性
  const onPropertyChange = (v: string[], opt: Options<CommonApi.ElPropertyType>[]) => {
    onChange?.({
      identifier: v.join('.'),
      identifierName: opt.map((item) => item.label).join('/'),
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
  // 选择对比策略
  const onOperatorChange = (v: string) => {
    onChange?.({
      ...value,
      operator: v,
    })
  }
  //   选择/输入对比值
  const onValueChange = (v: string, opt: any) => {
    onChange?.({
      ...value,
      value: v,
      valueName: opt ? opt.label : v,
    })
  }
  //   输入延迟时间
  const onDelayChange = (v: any) => {
    onChange?.({
      ...value,
      delayTime: v,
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
    if (!value?.identifier || !propertyList?.length) {
      return
    }
    setInInit(false)
    const current = reconcileElement(value.identifier.split('.'), propertyList)
    setDataType(current.dataType)
    setLimitProps(current.limitProps)
  }, [isInit, propertyList, ruleCode, value?.identifier])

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
        <Cascader
          placeholder={t('$选择属性名称$')}
          value={value?.identifier?.split('.')}
          onChange={onPropertyChange as any}
          options={propertyList}
          style={{
            width: 190,
          }}
          allowClear={false}
        />
      </Col>
      {type !== 'ACTION' && (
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
      )}

      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <SpecsItem
          width={190}
          value={value?.value}
          onChange={onValueChange}
          dataType={dataType}
          limitProps={limitProps}
          operator={value?.operator}
        />
      </Col>
      {type === 'ACTION' && (
        <Col
          style={{
            marginBottom: 10,
          }}
        >
          <InputNumber
            placeholder={t('$输入延时时间（1-60)$')}
            value={value?.delayTime}
            onChange={onDelayChange}
            style={{
              width: 190,
            }}
            min={1}
            max={60}
            step={1}
            precision={0}
          />
        </Col>
      )}
    </>
  )
}
export default PropertySelect
