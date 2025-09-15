/*
 * @Author: linqibin
 * @Date: 2023-05-18 18:11:01
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-28 15:54:16
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Row, Select } from 'antd'
import { ConditionTypeOpt, ConditionType } from '@/constans/engine'
import type { SceneApi } from '@/api/engine'
import { useDevice, useElement } from '@hooks'
import TimeRange from '../components/TimeRange'
import PropertySelect from './property'
import { DataType, ElementType } from '@/constans/model'
import { useContext, useEffect, useMemo } from 'react'
import { Context } from './context'
import { useTranslation } from 'react-i18next'
interface IP {
  value?: SceneApi.ConditionProps
  onChange?: (data: SceneApi.ConditionProps) => void
  productList?: Options[]
  projectList?: Options<string>[]
  isView?: boolean
}
const Condition: React.FC<IP> = ({ productList, value, onChange, projectList, isView = false }) => {
  const { t } = useTranslation('engine')
  const { ruleCode } = useContext(Context)
  // 根据产品获取设备
  const { deviceList, mutate } = useDevice(['deviceList'])
  // 根据产品获取元素
  const { mutate: getThingElement, propertyList } = useElement(['thingElement'])
  // 选择触发器类型
  const onConditionTypeChange = (v: `${ConditionType}`) => {
    onChange?.({
      type: v,
    })
  }
  //   选择产品
  const onProductChange = (v: string) => {
    onChange?.({
      type: ConditionType.DEVICE_PROPERTY,
      devicePropertyCondition: {
        productKey: v,
        projectCode: value?.devicePropertyCondition?.projectCode,
        projectName: value?.devicePropertyCondition?.projectName,
      },
    })
    mutate({
      productKey: v,
      projectCode: value?.devicePropertyCondition?.projectCode,
    })
    getThingElement({
      productKey: v,
      elementType: ElementType.PROPERTY,
    })
  }
  //  选择项目
  const onProjectChange = (v: string, opt: Options) => {
    console.log(v)
    onChange?.({
      type: ConditionType.DEVICE_PROPERTY,
      devicePropertyCondition: {
        ...value?.devicePropertyCondition,
        projectCode: v,
        projectName: opt?.label,
        deviceNumber: undefined,
        did: undefined,
      },
    })
    if (value?.devicePropertyCondition?.productKey) {
      mutate({
        projectCode: v,
        productKey: value.devicePropertyCondition.productKey,
      })
    }
  }
  //   选择设备
  const onDeviceChange = (v: string, opt: Options<string>) => {
    onChange?.({
      type: ConditionType.DEVICE_PROPERTY,
      devicePropertyCondition: {
        ...value?.devicePropertyCondition,
        deviceNumber: opt?.extra,
        did: v,
      },
    })
  }
  // 选择属性
  const onPropertyChange = (v: any) => {
    onChange?.({
      type: ConditionType.DEVICE_PROPERTY,
      devicePropertyCondition: {
        ...value?.devicePropertyCondition,
        propertyFilter: v,
      },
    })
  }
  //   选择执行时间范围
  const onTimeRangeChange = (v: SceneApi.ConditionProps['timeRange']) => {
    onChange?.({
      type: ConditionType.TIME_RANGE,
      timeRange: v,
    })
  }

  // 编辑级联默认处理
  useEffect(() => {
    if (!ruleCode) {
      return
    }
    if (value?.type !== ConditionType.DEVICE_PROPERTY) {
      return
    }
    const { devicePropertyCondition } = value
    if (!devicePropertyCondition) {
      return
    }
    const { productKey, projectCode } = devicePropertyCondition
    if (productKey) {
      mutate({
        productKey,
        projectCode,
      })
      getThingElement({
        productKey,
        elementType: ElementType.PROPERTY,
      })
    }
  }, [getThingElement, mutate, ruleCode, value])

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
  return (
    <Row gutter={14}>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <Select
          placeholder={t('$选择执行条件类型$')}
          options={ConditionTypeOpt}
          value={value?.type}
          onChange={onConditionTypeChange}
          style={{
            width: 190,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Col>
      {value?.type === ConditionType.TIME_RANGE && (
        <div
          style={{
            width: '100%',
          }}
        >
          <TimeRange
            style={{
              width: 618,
              marginLeft: 6,
            }}
            checkCardWidth={62}
            value={value.timeRange}
            onChange={onTimeRangeChange as any}
            isView={isView}
          />
        </div>
      )}
      {value?.type === ConditionType.DEVICE_PROPERTY && (
        <>
          <Col
            style={{
              marginBottom: 10,
            }}
          >
            <Select
              placeholder={t('$选择产品$')}
              options={productList}
              value={value?.devicePropertyCondition?.productKey}
              onChange={onProductChange}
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
            <Select
              placeholder={t('$选择项目$')}
              value={value?.devicePropertyCondition?.projectCode}
              onChange={onProjectChange as any}
              options={projectList}
              style={{
                width: 190,
              }}
              allowClear
              showSearch
              optionFilterProp="label"
              fieldNames={{
                value: 'extra',
              }}
            />
          </Col>
          <Col
            style={{
              marginBottom: 10,
            }}
          >
            <Select
              placeholder={t('$选择设备$')}
              options={deviceList}
              value={value?.devicePropertyCondition?.did}
              onChange={onDeviceChange as any}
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
            value={value?.devicePropertyCondition?.propertyFilter}
            onChange={onPropertyChange}
          />
        </>
      )}
    </Row>
  )
}
export default Condition
