/*
 * @Author: liuyue
 * @Date:  2023-11-08 15:48:05
 * @LastEditors: liuyue
 * @LastEditTime: 2024-08-21 15:15:33
 * @Description: 远程调试
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { DatePicker, Form, Input, InputNumber, Select } from 'antd'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
const Property: React.FC<{
  item: any
  restField: any
  name: any
  onChange: any
}> = ({ item, restField, name, onChange }) => {
  const { t } = useTranslation('device')
  const renderBool = useCallback((specs: any) => {
    const keys = Object.keys(specs)
    return keys?.map((items: any) => {
      return {
        value: items,
        label: specs?.[items],
      }
    })
  }, [])
  const isJSON = useCallback((str: any) => {
    try {
      const toObj = JSON.parse(str) // json字符串转对象
      //判断条件 1. 排除null可能性 2. 确保数据是对象或数组
      if (toObj && typeof toObj === 'object') {
        return true
      }
    } catch {}
    return false
  }, [])
  const onValidator = (_: any, value: string | any[]) => {
    if (value === '' || value === undefined || value === null) {
      if (['BOOL', 'ENUM'].includes(item?.dataType?.type)) {
        return Promise.reject(new Error(t('$请选择$')))
      } else {
        return Promise.reject(new Error(t('$请输入$')))
      }
    }
    if (['STRUCT', 'RAW'].includes(item?.dataType?.type)) {
      if (value[0] !== '{' || value[value.length - 1] !== '}' || !isJSON(value)) {
        return Promise.reject(new Error(t('$请输入json格式字符串$')))
      }
    }
    if (item?.dataType?.type === 'ARRAY') {
      if (value[0] !== '[' || value[value.length - 1] !== ']' || !isJSON(value)) {
        return Promise.reject(new Error(t('$请输入数组格式字符串$')))
      }
    }
    return Promise.resolve()
  }
  return (
    <Form.Item
      {...restField}
      name={[name, 'value']}
      rules={[
        {
          validator: onValidator,
        },
      ]}
    >
      {['BOOL', 'ENUM'].includes(item?.dataType?.type) && (
        <Select
          options={renderBool(item?.dataType?.specs)}
          placeholder={t('$请选择$')}
          allowClear
          showSearch
          optionFilterProp="label"
          onBlur={() => onChange()}
        />
      )}

      {['INT', 'FLOAT', 'DOUBLE'].includes(item?.dataType?.type) && (
        <InputNumber
          placeholder={
            (item?.dataType?.specs?.min && item?.dataType?.specs?.max) ||
            item?.dataType?.specs?.step
              ? `${
                  item?.dataType?.specs?.min && item?.dataType?.specs?.max
                    ? t('$输入范围：$') +
                      item?.dataType?.specs?.min +
                      '~' +
                      item?.dataType?.specs?.max
                    : ''
                } ${item?.dataType?.specs?.step ? t('$步长：$') + item?.dataType?.specs?.step : ''}`
              : t('$请输入$')
          }
          min={item?.dataType?.specs?.min}
          max={item?.dataType?.specs?.max}
          step={item?.dataType?.specs?.step}
          style={{
            width: '100%',
          }}
          addonAfter={item?.dataType?.specs?.unit}
          onBlur={() => onChange()}
        />
      )}

      {['TEXT', 'RAW'].includes(item?.dataType?.type) && (
        <Input.TextArea
          placeholder={t('$请输入$')}
          maxLength={item?.dataType?.specs?.length}
          showCount={!!item?.dataType?.specs?.length}
          rows={1}
          onBlur={() => onChange()}
        />
      )}

      {['STRUCT', 'ARRAY'].includes(item?.dataType?.type) && (
        <Input.TextArea placeholder={t('$请输入$')} rows={1} onChange={() => onChange()} />
      )}
      {['DATE'].includes(item?.dataType?.type) && (
        <DatePicker
          showTime
          onBlur={() => onChange()}
          style={{
            width: '100%',
          }}
        />
      )}
    </Form.Item>
  )
}
export default Property
