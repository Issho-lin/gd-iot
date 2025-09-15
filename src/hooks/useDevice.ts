/*
 * @Author: linqibin
 * @Date: 2023-05-19 09:26:30
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-22 17:10:07
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { CommonApi } from '@api'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
/**
 * 根据物模型获取设备下拉列表
 * @returns
 */
export default function useDevice(mutationKey: string[]) {
  const [deviceList, setDeviceList] = useState<Options<CommonApi.ResDevice['deviceNumber']>[]>([])
  const { mutate } = useMutation(mutationKey, async (params: CommonApi.ReqByProduct) => {
    const res = await CommonApi.getDevListByProduct(params)
    const { data } = res
    if (Array.isArray(data)) {
      setDeviceList(
        data.map((item) => ({
          label: item.deviceName,
          value: item.did,
          extra: item.deviceNumber,
          version: item.version,
        })),
      )
    }
    return []
  })
  return { mutate, deviceList, setDeviceList }
}
