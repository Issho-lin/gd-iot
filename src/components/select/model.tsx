/*
 * @Author:  liuyue
 * @Date: 2024-07-09 10:02:16
 * @LastEditors: liuyue
 * @LastEditTime: 2024-08-19 16:12:48
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState } from 'react'
import SelectWithPage from '@/components/select/selectWithPage'
import { useMutation } from '@tanstack/react-query'
import { ModelApi } from '@/api/device'
import type { SelectProps } from 'antd'
import { useTranslation } from 'react-i18next'
const ModelSelect: React.FC<
  SelectProps & {
    width?: number | string
    onChange?: (v: any, option: any) => void
  }
> = ({ width, onChange, ...rest }) => {
  const { t } = useTranslation('components')
  const [modelOptions, setModelOptions] = useState([])
  const [modelTotal, setModelTotal] = useState(0)
  // 获取物模型下拉数据
  const { mutate: fetchOptions } = useMutation(
    ['fetchModelOptions'],
    async (param: any) => {
      const res: any = await ModelApi.getProductPage(param)
      return {
        code: res.code,
        data: res.data,
      }
    },
    {
      onSuccess: ({ code, data }) => {
        if (code !== 200) {
          return
        }
        setModelOptions(
          data?.records?.map((item: any) => ({
            label: item.productName + '  (' + item.productKey + ')',
            value: item.productKey,
          })) || [],
        )
        setModelTotal(data?.total || 0)
      },
    },
  )
  return (
    <SelectWithPage
      fetchOptions={fetchOptions}
      options={modelOptions}
      total={modelTotal}
      placeholder={t('$请选择产品$')}
      style={{
        width: width || '100%',
      }}
      allowClear
      showSearch
      optionFilterProp="label"
      onSelChange={onChange}
      {...rest}
    />
  )
}
export default ModelSelect
