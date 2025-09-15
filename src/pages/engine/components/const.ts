import { ConditionSymbolOpt, SpecsListConditionSymbolOpt } from '@/constans/engine'
import { DataType, SpecsTypeMap } from '@/constans/model'

/*
 * @Author: linqibin
 * @Date: 2023-05-31 15:24:11
 * @LastEditors: linqibin
 * @LastEditTime: 2023-07-19 09:34:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'engine'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'engine',
  })
}
export enum TypeEnum {
  EVERYDAY = 'XXXX-XX-XX',
  EVERYMONTH = 'XXXX-XX',
  EVERYYEAR = 'XXXX',
  CUSTOM = 'CUSTOM',
}
export const TypeOptions = [
  {
    label: t('$每天$'),
    value: TypeEnum.EVERYDAY,
  },
  {
    label: t('$每月$'),
    value: TypeEnum.EVERYMONTH,
  },
  {
    label: t('$每年$'),
    value: TypeEnum.EVERYYEAR,
  },
  {
    label: t('$自定义$'),
    value: TypeEnum.CUSTOM,
  },
]
export const DayOptions = new Array(31).fill(0).map((_item, index) => ({
  label: `${String(index + 1).padStart(2, '0')}日`,
  value: String(index + 1).padStart(2, '0'),
}))
export const MonthDayMap = new Map([
  [1, 31],
  [2, 28],
  [3, 31],
  [4, 30],
  [5, 31],
  [6, 30],
  [7, 31],
  [8, 31],
  [9, 30],
  [10, 31],
  [11, 30],
  [12, 31],
])
export const MonthDayOptions = new Array(12).fill(0).map((_item, index) => ({
  label: `${String(index + 1).padStart(2, '0')}月`,
  value: String(index + 1).padStart(2, '0'),
  children: new Array(MonthDayMap.get(index + 1)).fill(0).map((_o, idx) => ({
    label: `${String(idx + 1).padStart(2, '0')}日`,
    value: String(idx + 1).padStart(2, '0'),
  })),
}))
export const getConditionSymbolOptions = (dataType?: DataType) => {
  if (!dataType) {
    return []
  }
  if (dataType && SpecsTypeMap.has(dataType as DataType)) {
    if (dataType !== DataType.INT && dataType !== DataType.FLOAT && dataType !== DataType.DOUBLE) {
      return ConditionSymbolOpt.filter((item) => item.value !== 'between')
    }
    return ConditionSymbolOpt
  }
  return SpecsListConditionSymbolOpt
}
