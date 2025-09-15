/*
 * @Author: linqibin
 * @Date: 2023-05-18 18:11:01
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-16 17:21:14
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Row, Select } from 'antd'
import type { CleanApi } from '@/api/engine'
import { useContext } from 'react'
import { Context } from './context'
import { useTranslation } from 'react-i18next'
interface IP {
  value?: CleanApi.RepearsProps
  onChange?: (data: CleanApi.RepearsProps) => void
  productList?: Options[]
  isView?: boolean
}
const Repears: React.FC<IP> = ({ productList, value, onChange, isView = false }) => {
  const { t } = useTranslation('engine')
  const { cleanId } = useContext(Context)
  //   选择产品
  const onProductChange = (v: string) => {
    onChange?.({
      productKey: v,
    })
  }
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
    </Row>
  )
}
export default Repears
