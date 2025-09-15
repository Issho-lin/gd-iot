/*
 * @Author: linqibin
 * @Date: 2023-05-31 18:22:16
 * @LastEditors: linqibin
 * @LastEditTime: 2023-07-19 08:51:58
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export const reconcileElement = (identifier: string[], elementList: any[]) => {
  try {
    if (identifier.length < 2) {
      const cur = elementList.find((el) => el.value === identifier[0])
      const { extra } = cur
      return {
        dataType: extra.dataType?.type?.toUpperCase(),
        limitProps: extra.dataType?.specs,
      }
    }
    console.log('identifier', identifier, elementList)
    const parent = elementList.find((el) => el.value === identifier[0])
    const cur = parent.children.find((el: any) => el.value === identifier[1])
    const { extra } = cur
    return {
      dataType: extra.type?.toUpperCase(),
      limitProps: extra.specs,
    }
  } catch (error) {
    return {}
  }
}
