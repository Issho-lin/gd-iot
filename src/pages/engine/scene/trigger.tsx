/*
 * @Author: linqibin
 * @Date: 2023-05-18 16:33:43
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-31 17:18:25
 * @Description: 触发器
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useMemo } from 'react'
import { Col, Input, Row, Select, Tooltip } from 'antd'
import type { DevStatusTrigger } from '@/constans/engine'
import {
  TriggerTypeOpt,
  TriggerType,
  DevTriggerType,
  DevTriggerTypeOpt,
  DevStatusTriggerOpt,
} from '@/constans/engine'
import type { SceneApi } from '@/api/engine'
import { useDevice, useElement } from '@hooks'
import { Button, Cron } from '@components'
import { DataType, ElementType } from '@/constans/model'
import type { ValueType as IProperty } from './property'
import PropertySelect from './property'
import EventSelect from './event'
import { Context } from './context'
import { useContext, useEffect, useRef } from 'react'
import type { ICronRef } from '@/components/cron'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
interface IP {
  value?: SceneApi.TriggerProps
  onChange?: (data: SceneApi.TriggerProps) => void
  productList?: Options[]
  projectList?: Options<string>[]
  isView: boolean
}
const Trigger: React.FC<IP> = ({ value, onChange, productList, projectList, isView }) => {
  const { t } = useTranslation('engine')
  const { ruleCode } = useContext(Context)

  // 根据产品获取设备
  const { deviceList, mutate } = useDevice(['deviceList'])
  // 根据产品获取元素
  const { mutate: getThingElement, propertyList, eventList } = useElement(['thingElement'])
  // 选择触发器类型
  const onTriggerTypeChange = (v: `${TriggerType}`) => {
    onChange?.({
      type: v,
    })
  }
  //   选择产品
  const onProductChange = (v: string) => {
    onChange?.({
      type: TriggerType.DEVICE_TRIGGER,
      deviceTrigger: {
        productKey: v,
        projectCode: value?.deviceTrigger?.projectCode,
        projectName: value?.deviceTrigger?.projectName,
      },
    })
    mutate({
      productKey: v,
      projectCode: value?.deviceTrigger?.projectCode,
    })
  }
  //  选择项目
  const onProjectChange = (v: string, opt: Options) => {
    console.log(v)
    onChange?.({
      type: TriggerType.DEVICE_TRIGGER,
      deviceTrigger: {
        ...value?.deviceTrigger,
        projectCode: v,
        projectName: opt?.label,
        did: undefined,
        deviceNumber: undefined,
      },
    })
    if (value?.deviceTrigger?.productKey) {
      mutate({
        projectCode: v,
        productKey: value.deviceTrigger.productKey,
      })
    }
  }
  //   选择设备
  const onDeviceChange = (v: string, opt: Options<string>) => {
    onChange?.({
      type: TriggerType.DEVICE_TRIGGER,
      deviceTrigger: {
        ...value?.deviceTrigger,
        deviceNumber: opt?.extra,
        did: v,
        // type: undefined,
        // propertyTrigger: undefined,
        // eventTrigger: undefined,
      },
    })
  }
  //   选择设备触发类型
  const onDevTriggerTypeChange = (v: `${DevTriggerType}`) => {
    onChange?.({
      type: TriggerType.DEVICE_TRIGGER,
      deviceTrigger: {
        ...value?.deviceTrigger,
        type: v,
      },
    })
    if (value?.deviceTrigger?.productKey) {
      const elementType =
        v === DevTriggerType.PROPERTY_TRIGGER
          ? ElementType.PROPERTY
          : v === DevTriggerType.EVENT_TRIGGER
          ? ElementType.EVENT
          : ElementType.SERVICE
      getThingElement({
        productKey: value.deviceTrigger.productKey,
        elementType,
      })
    }
  }
  //   选择设备状态触发
  const onStatusTriggerChange = (v: `${DevStatusTrigger}`) => {
    onChange?.({
      type: TriggerType.DEVICE_TRIGGER,
      deviceTrigger: {
        ...value?.deviceTrigger,
        type: DevTriggerType.STATUS_TRIGGER,
        statusTrigger: v,
        propertyTrigger: undefined,
        eventTrigger: undefined,
      },
    })
  }

  // 选择设备属性
  const onPropertyTriggerChange = (v: IProperty) => {
    onChange?.({
      type: TriggerType.DEVICE_TRIGGER,
      deviceTrigger: {
        ...value?.deviceTrigger,
        type: DevTriggerType.PROPERTY_TRIGGER,
        propertyTrigger: v,
        statusTrigger: undefined,
        eventTrigger: undefined,
      },
    })
  }

  //   选择设备事件
  const onEventTriggerChange = (v: any) => {
    onChange?.({
      type: TriggerType.DEVICE_TRIGGER,
      deviceTrigger: {
        ...value?.deviceTrigger,
        type: DevTriggerType.EVENT_TRIGGER,
        eventTrigger: v,
        propertyTrigger: undefined,
        statusTrigger: undefined,
      },
    })
  }
  //   生成cron表达式
  const onCronChange = useCallback(
    (v: string) => {
      onChange?.({
        type: TriggerType.TIME_TRIGGER,
        timeTrigger: {
          cron: v,
        },
      })
    },
    [onChange],
  )

  // 编辑级联默认处理
  useEffect(() => {
    if (!ruleCode) {
      return
    }
    if (value?.type !== TriggerType.DEVICE_TRIGGER) {
      return
    }
    const { deviceTrigger } = value
    if (!deviceTrigger) {
      return
    }
    const { productKey, type, projectCode } = deviceTrigger
    if (productKey) {
      mutate({
        productKey,
        projectCode,
      })
      if (type && type !== DevTriggerType.STATUS_TRIGGER) {
        getThingElement({
          productKey,
          elementType: type.split('_')[0] as ElementType,
        })
      }
    }
  }, [getThingElement, mutate, ruleCode, value])

  // 解析cron表达式
  const cronRef = useRef<ICronRef>({})
  const onParseCron = async () => {
    const cronVal = value?.timeTrigger?.cron
    if (cronVal) {
      const res = await cronRef.current.parseToUI?.(cronVal)
      console.log(res)
    }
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
  return (
    <Row gutter={14}>
      <Col
        style={{
          marginBottom: 10,
        }}
      >
        <Select
          placeholder={t('$选择触发器类型$')}
          value={value?.type}
          onChange={onTriggerTypeChange}
          options={TriggerTypeOpt}
          style={{
            width: 190,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Col>
      {value?.type === TriggerType.TIME_TRIGGER && (
        <>
          <Col
            style={{
              marginBottom: 10,
            }}
          >
            <Input
              readOnly
              value={value.timeTrigger?.cron}
              placeholder={t('$请从下方选择器中生成cron表达式$')}
              style={{
                width: 280,
              }}
            />
            <Button
              type="primary"
              onClick={onParseCron}
              style={{
                marginLeft: 10,
                marginRight: 10,
              }}
            >
              {t('$解析到UI$')}
            </Button>
            <Tooltip
              title={
                <div>
                  <p>cron=* * * * * * *</p>
                  <p>{t('$cron表达式格式:$')}</p>
                  <p>{t('${秒数} {分钟} {小时} {日期} {月份} {星期} {年份(可为空)}$')}</p>
                  <p>{t('$*代表未选择具体时间，一直生效$')}</p>
                </div>
              }
              overlayStyle={{
                maxWidth: 'unset',
              }}
            >
              <QuestionCircleOutlined
                style={{
                  color: '#FAAD14',
                  fontSize: 16,
                  cursor: 'pointer',
                }}
              />
            </Tooltip>
          </Col>
          <Cron
            ref={cronRef}
            value={value.timeTrigger?.cron}
            onChange={onCronChange}
            panesShow={{
              second: false,
            }}
            defaultTab="minute"
            style={{
              marginLeft: 6,
            }}
            isView={isView}
          />
        </>
      )}

      {value?.type === TriggerType.DEVICE_TRIGGER && (
        <>
          <Col
            style={{
              marginBottom: 10,
            }}
          >
            <Select
              placeholder={t('$选择产品$')}
              value={value?.deviceTrigger?.productKey}
              onChange={onProductChange}
              options={productList}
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
              value={value?.deviceTrigger?.projectCode}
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
              value={value?.deviceTrigger?.did}
              onChange={onDeviceChange as any}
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
              placeholder={t('$选择触发方式$')}
              options={DevTriggerTypeOpt}
              value={value?.deviceTrigger?.type}
              onChange={onDevTriggerTypeChange}
              style={{
                width: 190,
              }}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Col>
          {value?.deviceTrigger?.type === DevTriggerType.STATUS_TRIGGER && (
            <Col
              style={{
                marginBottom: 10,
              }}
            >
              <Select
                placeholder={t('$选择状态$')}
                options={DevStatusTriggerOpt}
                value={value.deviceTrigger.statusTrigger}
                onChange={onStatusTriggerChange}
                style={{
                  width: 190,
                }}
                allowClear
                showSearch
                optionFilterProp="label"
              />
            </Col>
          )}
          {value?.deviceTrigger?.type === DevTriggerType.PROPERTY_TRIGGER && (
            <PropertySelect
              type="TRIGGER"
              value={value.deviceTrigger.propertyTrigger}
              propertyList={propertyOpt}
              onChange={onPropertyTriggerChange}
            />
          )}
          {value?.deviceTrigger?.type === DevTriggerType.EVENT_TRIGGER && (
            <EventSelect
              type="TRIGGER"
              value={value?.deviceTrigger?.eventTrigger}
              eventList={eventList}
              onChange={onEventTriggerChange}
            />
          )}
        </>
      )}
    </Row>
  )
}
export default Trigger
