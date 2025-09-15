/*
 * @Author: linqibin
 * @Date: 2023-05-23 09:29:45
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-15 17:36:50
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { ConditionSymbol } from '@/constans/engine'
import { DataType } from '@/constans/model'
import { generateObjToOptions } from '@/utils/tools'
import { DatePicker, Input, InputNumber, Form, Select } from 'antd'
import type { Rule } from 'antd/es/form'
import dayjs from 'dayjs'
import NumRange from './NumRange'
import { useTranslation } from 'react-i18next'
interface IP {
  limitProps?: any
  name: string
  label?: string
  width?: string | number
  rules?: Rule[]
  dataType?: DataType
  operator?: string
}
const SpecsFormItem: React.FC<IP> = ({
  limitProps,
  name,
  width = '100%',
  label,
  dataType,
  rules,
  operator,
}) => {
  const { t } = useTranslation('engine')
  if (!limitProps) {
    return (
      <Form.Item name={name} label={label} rules={rules}>
        <Input
          style={{
            width,
          }}
          placeholder={t('$输入对比值$')}
        />
      </Form.Item>
    )
  }
  const { defaultValue, min, max, step, precise, unit, length } = limitProps
  if (dataType === DataType.DATE) {
    return (
      <Form.Item
        name={name}
        label={label}
        initialValue={defaultValue ? dayjs(defaultValue) : undefined}
        rules={rules}
      >
        <DatePicker
          style={{
            width,
          }}
          showTime
        />
      </Form.Item>
    )
  }
  if (dataType === DataType.INT) {
    const range = min && max ? `输入范围：${min}~${max} ` : ''
    if (operator === ConditionSymbol.between) {
      return (
        <Form.Item name={name} label={label} rules={rules}>
          <NumRange limitProps={limitProps} />
        </Form.Item>
      )
    }
    return (
      <Form.Item name={name} label={label} initialValue={defaultValue} rules={rules}>
        <InputNumber
          placeholder={`${range}${step ? t('$步长：$') + step : ''}`}
          min={min}
          max={max}
          step={step}
          precision={0}
          style={{
            width,
          }}
          addonAfter={unit}
        />
      </Form.Item>
    )
  }
  if (dataType === DataType.FLOAT || dataType === DataType.DOUBLE) {
    const range = min && max ? `输入范围：${min}~${max} ` : ''
    if (operator === ConditionSymbol.between) {
      return (
        <Form.Item name={name} label={label} rules={rules}>
          <NumRange limitProps={limitProps} />
        </Form.Item>
      )
    }
    return (
      <Form.Item name={name} label={label} initialValue={defaultValue} rules={rules}>
        <InputNumber
          placeholder={`${range}${step ? t('$步长：$') + step : ''} ${
            precise ? t('$精度：$') + precise : ''
          }`}
          min={min}
          max={max}
          precision={precise}
          style={{
            width,
          }}
          addonAfter={unit}
        />
      </Form.Item>
    )
  }
  if (dataType === DataType.TEXT) {
    return (
      <Form.Item name={name} label={label} initialValue={defaultValue} rules={rules}>
        <Input
          placeholder={`最大输入长度：${length}`}
          addonAfter={unit}
          maxLength={length}
          style={{
            width,
          }}
        />
      </Form.Item>
    )
  }
  if (dataType === DataType.BOOL || dataType === DataType.ENUM) {
    return (
      <Form.Item name={name} label={label} initialValue={defaultValue} rules={rules}>
        <Select
          options={generateObjToOptions(limitProps)}
          style={{
            width,
          }}
          placeholder={t('$请选择对比值$')}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Form.Item>
    )
  }
  if (dataType === DataType.RAW) {
    return (
      <Form.Item name={name} label={label} initialValue={defaultValue} rules={rules}>
        <InputNumber
          style={{
            width,
          }}
          placeholder={t('$输入对比值$')}
          max={Number.MAX_SAFE_INTEGER}
          min={Number.MIN_SAFE_INTEGER}
        />
      </Form.Item>
    )
  }
  return (
    <Form.Item name={name} label={label} initialValue={defaultValue} rules={rules}>
      <Input
        style={{
          width,
        }}
        placeholder={t('$输入对比值$')}
      />
    </Form.Item>
  )
}
export default SpecsFormItem
