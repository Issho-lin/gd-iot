/*
 * @Author:liuyue
 * @Date:  2023-10-11 12:31:20
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-16 18:15:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Row, Select } from 'antd'
import type { CleanApi } from '@/api/engine'
import { useElement } from '@hooks'
import { DataType, ElementType } from '@/constans/model'
import { useContext, useEffect, useMemo } from 'react'
import { Context } from './context'
import PropertySelect from './property'
import { useTranslation } from 'react-i18next'
interface IP {
  value?: CleanApi.cleansProps
  onChange?: (data: CleanApi.cleansProps) => void
  productList?: Options[]
  isView?: boolean
}
const Cleans: React.FC<IP> = ({ productList, value, onChange, isView = false }) => {
  const { t } = useTranslation('engine')
  const { cleanId } = useContext(Context)
  const { mutate: getThingElement, propertyList } = useElement(['thingElement'])

  //   选择产品
  const onProductChange = (v: string) => {
    onChange?.({
      productKey: v,
    })
    getThingElement({
      productKey: v,
      elementType: ElementType.PROPERTY,
    })
  }

  // 选择属性
  const onPropertyChange = (v: any) => {
    onChange?.({
      ...value,
      propertyFilter: v,
    })
  }

  // 属性下拉选择
  const propertyOpt = useMemo(() => {
    if (!propertyList) {
      return []
    }
    // 过滤掉不支持的数据类型
    const noSupportType = [
      DataType.RAW,
      DataType.TEXT,
      DataType.STRUCT,
      DataType.ARRAY,
      DataType.DATE,
    ]
    return propertyList.filter((item: any) => !noSupportType.includes(item.extra?.dataType?.type))
  }, [propertyList])

  // 编辑默认处理
  useEffect(() => {
    if (!cleanId) {
      return
    }
    if (!value?.productKey) {
      return
    }
    getThingElement({
      productKey: value?.productKey,
      elementType: ElementType.PROPERTY,
    })
  }, [cleanId, getThingElement, value, value?.productKey])
  return (
    <Row gutter={14}>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <Select
          placeholder={t('$选择产品$')}
          options={productList}
          value={value?.productKey}
          onChange={onProductChange}
          style={{
            width: 190,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Col>
      <PropertySelect
        type="CONDITION"
        propertyList={propertyOpt}
        value={value?.propertyFilter}
        onChange={onPropertyChange}
      />
    </Row>
  )
}
export default Cleans
