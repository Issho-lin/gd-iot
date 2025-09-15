import type { CommonApi } from '@api'
import { Col, Row, Select } from 'antd'
import { useContext, useEffect, useMemo, useState } from 'react'
import SpecsItem from './specsItem'
import type { DataType } from '@/constans/model'
import styles from './service.module.less'
import { Context } from './context'
import { SERVICE_INPUT_PARAM_TYPE } from './const'
import { useTranslation } from 'react-i18next'
export type ValueType = {
  identifier?: string
  identifierName?: string
  /** JSON */
  inputParam?: string
}
interface IP {
  value?: ValueType
  onChange?: (value: ValueType) => void
  serviceList?: Options<CommonApi.ElServiceType>[]
}
const ServiceSelect: React.FC<IP> = ({ value, serviceList, onChange }) => {
  const { t } = useTranslation('engine')
  const { ruleCode } = useContext(Context)
  const inputVal = useMemo(() => {
    if (!value?.inputParam) {
      return {}
    }
    return JSON.parse(value.inputParam)
  }, [value?.inputParam])

  //   输入参数集合
  const [inputData, setInputData] = useState<CommonApi.ElServiceType['inputData']>([])

  //   选择服务名称
  const onServiceChange = (v: string, opt: Options<CommonApi.ElServiceType>) => {
    onChange?.({
      ...value,
      identifier: v,
      identifierName: opt.label,
    })
    const { extra } = opt
    if (!extra) {
      return
    }
    setInputData(extra.inputData)
  }
  const onValueChange = (key: string, v: any) => {
    onChange?.({
      ...value,
      inputParam: JSON.stringify({
        ...inputVal,
        [key]: v,
      }),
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
    if (!value?.identifier || !serviceList?.length) {
      return
    }
    const serviceItem = serviceList.find((item) => item.value === value.identifier)?.extra
    if (!serviceItem) {
      return
    }
    setInInit(false)
    setInputData(serviceItem.inputData)
  }, [isInit, ruleCode, serviceList, value?.identifier])
  useEffect(() => {
    console.log(inputData)
  }, [inputData])
  const validInputData = useMemo(() => {
    if (!inputData?.length) {
      return []
    }
    return inputData.filter((item) => SERVICE_INPUT_PARAM_TYPE.has(item.dataType.type as any))
  }, [inputData])
  return (
    <>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <Select
          placeholder={t('$选择服务名称$')}
          value={value?.identifier}
          onChange={onServiceChange as any}
          options={serviceList}
          style={{
            width: 190,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Col>
      <Col span={24}>
        {!!value?.identifier && !!validInputData?.length && (
          <div className={styles['input-list']}>
            {validInputData.map((item, index) => (
              <Row
                align="middle"
                key={item.identifier}
                style={{
                  marginBottom: 16,
                }}
              >
                <span className={styles.label}>
                  {t('$入参$')}
                  {index + 1}：{item.identifier}
                </span>
                <SpecsItem
                  width="100%"
                  allowClear={true}
                  value={inputVal[item.identifier]}
                  onChange={(v) => onValueChange(item.identifier, v)}
                  dataType={item.dataType.type as DataType}
                  limitProps={item.dataType.specs}
                />
              </Row>
            ))}
          </div>
        )}
      </Col>
    </>
  )
}
export default ServiceSelect
