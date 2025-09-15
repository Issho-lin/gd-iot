/*
 * @Author: liuyue
 * @Date:  2023-11-08 15:48:05
 * @LastEditors: linqibin
 * @LastEditTime: 2025-04-14 09:37:16
 * @Description: 远程调试
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { Button, DatePicker, Form, Input, InputNumber, Select, message } from 'antd'
import { useCallback } from 'react'
import styles from './index.module.less'
import { DebuggingApi } from '@/api/monitoring'
import { useMutation } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
const Property: React.FC<{
  item: any
  activeBtnKey?: any
  deviceId: any
  form: any
}> = ({ item, activeBtnKey, deviceId, form }) => {
  const { t } = useTranslation('monitoring')
  const renderBool = useCallback((specs: any) => {
    const keys = Object.keys(specs)
    return keys?.map((items: any) => {
      return {
        value: items,
        label: specs?.[items],
      }
    })
  }, [])
  const getDeviceReported = useCallback(async () => {
    if (!deviceId || !item.identifier) return
    const res: any = await DebuggingApi.getDeviceReported({
      identifier: item.identifier,
      did: deviceId,
    })
    console.log(res, item)
    if (
      res.code === 200 &&
      !res?.data?.value &&
      res?.data?.value !== 0 &&
      res?.data?.value !== false
    ) {
      message.info(t('$暂无属性值$'))
      return
    }
    if (
      res.code === 200 &&
      res.data &&
      (!!res.data.value || typeof res.data.value === 'boolean' || res.data.value === 0)
    ) {
      if (['BOOL', 'ENUM'].includes(item?.dataType?.type)) {
        const v =
          typeof res.data.value === 'string' ? res.data.value?.split('(')[0] : `${res.data.value}`
        form.setFieldValue(item.identifier, v)
      } else if (item?.dataType?.type === 'DATE') {
        form.setFieldValue(item.identifier, dayjs(res?.data?.value))
      } else if (['STRUCT', 'RAW', 'ARRAY'].includes(item?.dataType?.type)) {
        form.setFieldValue(item.identifier, JSON.stringify(res?.data?.value))
      } else {
        form.setFieldValue(item.identifier, res?.data?.value)
      }
      console.log(item.identifier, res?.data?.value)
    }
  }, [deviceId, form, item, t])

  // 上报v
  const { mutate: onSetProperties, isLoading } = useMutation(
    ['onSetProperties'],
    async (v: any) => {
      return await DebuggingApi.setProperties(v)
    },
  )
  const setProperties = useCallback(() => {
    if (!form.getFieldValue(item.identifier) && form.getFieldValue(item.identifier) !== 0) {
      message.error(t('$请输入内容$'))
    } else {
      const obj: any = {}
      obj[item.identifier] =
        item?.dataType?.type === 'DATE'
          ? new Date(
              dayjs(form.getFieldValue(item.identifier))?.format('YYYY-MM-DD HH:mm:ss'),
            )?.getTime()
          : ['STRUCT', 'RAW', 'ARRAY'].includes(item?.dataType?.type)
          ? JSON.parse(form.getFieldValue(item.identifier))
          : form.getFieldValue(item.identifier)
      onSetProperties({
        properties: obj,
        did: deviceId,
      })
    }
  }, [deviceId, form, item?.dataType?.type, item.identifier, onSetProperties])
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
    if (value === '' || value === undefined || value === null) return Promise.resolve()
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
    <div className={styles.spaceLine}>
      <Form.Item
        name={item.identifier}
        label={item.name}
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
                  } ${
                    item?.dataType?.specs?.step ? t('$步长：$') + item?.dataType?.specs?.step : ''
                  }`
                : t('$请输入$')
            }
            min={item?.dataType?.specs?.min}
            max={item?.dataType?.specs?.max}
            step={item?.dataType?.specs?.step}
            style={{
              width: '100%',
            }}
            addonAfter={item?.dataType?.specs?.unit}
          />
        )}

        {['TEXT', 'RAW'].includes(item?.dataType?.type) && (
          <Input.TextArea
            placeholder={t('$请输入$')}
            maxLength={item?.dataType?.specs?.length}
            showCount={!!item?.dataType?.specs?.length}
            rows={1}
          />
        )}

        {['STRUCT', 'ARRAY'].includes(item?.dataType?.type) && (
          <Input.TextArea placeholder={t('$请输入$')} rows={1} />
        )}
        {['DATE'].includes(item?.dataType?.type) && <DatePicker showTime />}
      </Form.Item>

      {activeBtnKey === 'invokeProperties' && (
        <div className={styles.propertySet}>
          <div className={styles.pull} onClick={getDeviceReported}>
            {t('$获取$')}
          </div>
          {item.accessMode === 'RW' && (
            <Button className={styles.set} onClick={setProperties} loading={isLoading}>
              {t('$设置$')}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
export default Property
