/*
 * @Author: linqibin
 * @Date: 2023-05-23 16:28:12
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-16 17:09:57
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import type { CommonApi } from '@api'
import { Cascader, Col } from 'antd'
import { useContext, useEffect, useState } from 'react'
import { Context } from './context'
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
  propertyList?: any[]
  type: 'TRIGGER' | 'ACTION' | 'CONDITION'
}
const RepearsPropertySelect: React.FC<IP> = ({ value, propertyList, onChange }) => {
  const { t } = useTranslation('engine')
  const { cleanId } = useContext(Context)

  // 选择属性
  const onPropertyChange = (v: string[], opt: Options<CommonApi.ElPropertyType>[]) => {
    onChange?.({
      identifier: v.join('.'),
      identifierName: opt.map((item) => item.label).join('/'),
      operator: undefined,
      value: undefined,
      valueName: undefined,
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
    if (!value?.identifier || !propertyList?.length) {
      return
    }
    setInInit(false)
  }, [isInit, propertyList, cleanId, value?.identifier])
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
    </>
  )
}
export default RepearsPropertySelect
