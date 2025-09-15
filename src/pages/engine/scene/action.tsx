/*
 * @Author: linqibin
 * @Date: 2023-05-19 08:34:47
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-04 11:51:11
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Row, Select } from 'antd'
import { ActionType, ActionTypeOpt, DevActionType, DevActionTypeOpt } from '@/constans/engine'
import { AppApi, type SceneApi } from '@/api/engine'
import { useDevice, useElement } from '@hooks'
import PropertySelect from './property'
import ServiceSelect from './service'
import { ElementType } from '@/constans/model'
import { useContext, useEffect, useState } from 'react'
import { Context } from './context'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
const getElementType = (type: `${DevActionType}`) => {
  return type === DevActionType.DEVICE_PROPERTY_ACTION
    ? ElementType.PROPERTY
    : type === DevActionType.DEVICE_SERVICE_ACTION
    ? ElementType.SERVICE
    : ElementType.EVENT
}
interface IP {
  value?: SceneApi.ActionProps
  onChange?: (data: SceneApi.ActionProps) => void
  productList?: Options[]
  projectList?: Options<string>[]
}
const Action: React.FC<IP> = ({ productList, value, onChange, projectList }) => {
  const { t } = useTranslation('engine')
  const { ruleCode } = useContext(Context)
  // 根据产品获取设备
  const { deviceList, mutate } = useDevice(['deviceList'])
  // 根据产品获取元素
  const { mutate: getThingElement, propertyList, serviceList } = useElement(['thingElement'])
  // 选择触发器类型
  const onActionTypeChange = (v: `${ActionType}`) => {
    onChange?.({
      type: v,
    })
  }
  //   选择产品
  const onProductChange = (v: string) => {
    onChange?.({
      type: ActionType.DEVICE_ACTION,
      deviceAction: {
        productKey: v,
        projectCode: value?.deviceAction?.projectCode,
        projectName: value?.deviceAction?.projectName,
      },
    })
    mutate({
      productKey: v,
      projectCode: value?.deviceAction?.projectCode,
    })
  }
  //  选择项目
  const onProjectChange = (v: string, opt: Options) => {
    console.log(v)
    onChange?.({
      type: ActionType.DEVICE_ACTION,
      deviceAction: {
        ...value?.deviceAction,
        projectCode: v,
        projectName: opt?.label,
        deviceNumber: undefined,
        did: undefined,
      },
    })
    if (value?.deviceAction?.productKey) {
      mutate({
        projectCode: v,
        productKey: value.deviceAction.productKey,
      })
    }
  }
  //   选择设备
  const onDeviceChange = (v: string, opt: Options<string>) => {
    onChange?.({
      type: ActionType.DEVICE_ACTION,
      deviceAction: {
        ...value?.deviceAction,
        deviceNumber: opt?.extra,
        did: v,
      },
    })
  }

  //   选择执行方式
  const onDevActionTypeChange = (v: `${DevActionType}`) => {
    onChange?.({
      type: ActionType.DEVICE_ACTION,
      deviceAction: {
        ...value?.deviceAction,
        type: v,
        serviceAction: undefined,
        propertyAction: undefined,
      },
    })
    if (value?.deviceAction?.productKey) {
      const elementType = getElementType(v)
      getThingElement({
        productKey: value.deviceAction.productKey,
        elementType,
      })
    }
  }
  // 选择设备属性
  const onPropertyActionChange = (v: any) => {
    onChange?.({
      type: ActionType.DEVICE_ACTION,
      deviceAction: {
        ...value?.deviceAction,
        type: DevActionType.DEVICE_PROPERTY_ACTION,
        serviceAction: undefined,
        propertyAction: v,
      },
    })
  }
  //   选择设备服务
  const onServiceActionChange = (v: any) => {
    onChange?.({
      type: ActionType.DEVICE_ACTION,
      deviceAction: {
        ...value?.deviceAction,
        type: DevActionType.DEVICE_SERVICE_ACTION,
        propertyAction: undefined,
        serviceAction: v,
      },
    })
  }

  // 编辑级联默认处理
  useEffect(() => {
    if (!ruleCode) {
      return
    }
    if (value?.type !== ActionType.DEVICE_ACTION) {
      return
    }
    const { deviceAction } = value
    if (!deviceAction) {
      return
    }
    const { productKey, type, projectCode } = deviceAction
    if (productKey) {
      mutate({
        productKey,
      })
      if (productKey) {
        mutate({
          productKey,
          projectCode,
        })
        if (type) {
          const elementType = getElementType(type)
          getThingElement({
            productKey,
            elementType,
          })
        }
      }
    }
  }, [getThingElement, mutate, ruleCode, value])

  //第三方应用

  const [pubProtocolOptions, setPubProtocolOptions] = useState([])

  const { data: appOptions } = useQuery(['appOptions'], async () => {
    const res: any = await AppApi.getThirdAppList()
    return (
      res.data?.map((item: any): any => {
        return {
          label: item?.thirdAppName,
          value: item?.appKey,
        }
      }) || []
    )
  })
  const onAppChange = (v: string) => {
    onChange?.({
      type: ActionType.MESSAGE_NOTICE,
      messageNoticeAction: {
        ...value?.messageNoticeAction,
        appKey: v,
      },
    })
    // const res: any = await AppApi.getPubProtocolsByAppKey()
    AppApi.getPubProtocolsByAppKey({ appKey: v }).then((res: any) => {
      setPubProtocolOptions(
        res.data?.map((item: any) => {
          return {
            label: item,
            value: item,
          }
        }),
      )
    })
  }

  const onPubProtocolChange = (v: string) => {
    onChange?.({
      type: ActionType.MESSAGE_NOTICE,
      messageNoticeAction: {
        ...value?.messageNoticeAction,
        pubProtocol: v,
      },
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
          placeholder={t('$选择执行动作类型$')}
          options={ActionTypeOpt}
          value={value?.type}
          onChange={onActionTypeChange}
          style={{
            width: 190,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
        />
      </Col>
      {value?.type === ActionType.MESSAGE_NOTICE && (
        <>
          <div
            style={{
              display: 'flex',
            }}
          >
            <Col
              style={{
                marginBottom: 10,
              }}
            >
              <Select
                placeholder={t('$选择第三方应用$')}
                options={appOptions}
                value={value?.messageNoticeAction?.appKey}
                onChange={onAppChange}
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
                placeholder={'选择推送协议类型'}
                options={pubProtocolOptions}
                value={value?.messageNoticeAction?.pubProtocol}
                onChange={onPubProtocolChange}
                style={{
                  width: 190,
                }}
                allowClear
                showSearch
                optionFilterProp="label"
              />
            </Col>
          </div>
        </>
      )}
      {value?.type === ActionType.DEVICE_ACTION && (
        <>
          <Col
            style={{
              marginBottom: 10,
            }}
          >
            <Select
              placeholder={t('$选择产品$')}
              options={productList}
              value={value?.deviceAction?.productKey}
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
              value={value?.deviceAction?.projectCode}
              onChange={onProjectChange as any}
              options={projectList}
              style={{
                width: 190,
              }}
              fieldNames={{
                value: 'extra',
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
              placeholder={t('$选择设备$')}
              options={deviceList}
              value={value?.deviceAction?.did}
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
              placeholder={t('$选择执行方式$')}
              options={DevActionTypeOpt}
              value={value?.deviceAction?.type}
              onChange={onDevActionTypeChange}
              style={{
                width: 190,
              }}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Col>
          <>
            {value?.deviceAction?.type === DevActionType.DEVICE_PROPERTY_ACTION ? (
              <PropertySelect
                type="ACTION"
                value={value.deviceAction.propertyAction}
                onChange={onPropertyActionChange}
                propertyList={propertyList}
              />
            ) : (
              <ServiceSelect
                serviceList={serviceList}
                value={value?.deviceAction?.serviceAction}
                onChange={onServiceActionChange}
              />
            )}
          </>
        </>
      )}
    </Row>
  )
}
export default Action
