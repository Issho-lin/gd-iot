/*
 * @Author: linqibin
 * @Date: 2023-05-23 16:28:12
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-16 16:27:08
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import type { DataType } from '@/constans/model'
import type { CommonApi } from '@api'
import { Cascader, Col, Select } from 'antd'
import { useContext, useEffect, useMemo, useState } from 'react'
import { Context } from './context'
import { reconcileElement } from '../components/utils'
import { getConditionSymbolOptions } from '../components/const'
import SpecsItem from '../scene/specsItem'
import { useTranslation } from 'react-i18next'
export type ValueType = {
  /** ab.c */
  propertyIdentifier?: string
  propertyIdentifierName?: string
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
  const { cleanId } = useContext(Context)
  // 属性数据类型
  const [dataType, setDataType] = useState<DataType>()
  const [limitProps, setLimitProps] = useState<any>()
  // 选择属性
  const onPropertyChange = (v: string[], opt: Options<CommonApi.ElPropertyType>[]) => {
    onChange?.({
      propertyIdentifier: v.join('.'),
      propertyIdentifierName: opt.map((item) => item.label).join('/'),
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
  const [isInit, setInInit] = useState(true)
  // 编辑时触发初始化SpecsItem组件
  useEffect(() => {
    if (!cleanId) {
      return
    }
    if (!isInit) {
      return
    }
    if (!value?.propertyIdentifier || !propertyList?.length) {
      return
    }
    setInInit(false)
    const current = reconcileElement(value?.propertyIdentifier.split('.'), propertyList)
    setDataType(current.dataType)
    setLimitProps(current.limitProps)
  }, [isInit, propertyList, cleanId, value?.propertyIdentifier])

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
          value={value?.propertyIdentifier?.split('.')}
          onChange={onPropertyChange as any}
          options={propertyList}
          style={{
            width: 190,
          }}
          allowClear={false}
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
          value={value?.value}
          onChange={onValueChange}
          dataType={dataType}
          limitProps={limitProps}
          operator={value?.operator}
        />
      </Col>
    </>
  )
}
export default PropertySelect
