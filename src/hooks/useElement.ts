/*
 * @Author: linqibin
 * @Date: 2023-05-22 16:19:06
 * @LastEditors: linqibin
 * @LastEditTime: 2023-07-17 08:59:46
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { DataType, ElementType } from '@/constans/model'
import { CommonApi } from '@api'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'

export default function useElement(mutationKey: string[]) {
  /** 属性列表 */
  const [propertyList, setPropertyList] = useState<Options<CommonApi.ElPropertyType>[]>([])
  /** 事件列表 */
  const [eventList, setEventList] = useState<Options<CommonApi.ElEventType>[]>([])
  /** 服务列表 */
  const [serviceList, setServiceList] = useState<Options<CommonApi.ElServiceType>[]>([])

  const { mutate } = useMutation(mutationKey, async (params: CommonApi.ReqElementByProduct) => {
    const res = await CommonApi.getThingElementByProduct(params)
    const { code, data } = res
    if (code !== 200) {
      return null
    }
    if (!params.elementType || params.elementType === ElementType.PROPERTY) {
      setPropertyList(
        data.properties.map((item) => ({
          label: item.name,
          value: item.identifier,
          extra: item,
          children:
            item.dataType?.type === DataType.STRUCT && Array.isArray(item.dataType?.specs)
              ? item.dataType?.specs?.map((child) => ({
                  label: child.name,
                  value: child.identifier,
                  extra: child,
                }))
              : [],
        })),
      )
    }
    if (!params.elementType || params.elementType === ElementType.EVENT) {
      setEventList(
        data.events.map((item) => ({
          label: item.name,
          value: item.identifier,
          extra: item,
        })),
      )
    }
    if (!params.elementType || params.elementType === ElementType.SERVICE) {
      setServiceList(
        data.services.map((item) => ({
          label: item.name,
          value: item.identifier,
          extra: item,
        })),
      )
    }

    return data
  })
  return {
    mutate,
    propertyList,
    eventList,
    serviceList,
    setPropertyList,
    setEventList,
    setServiceList,
  }
}
