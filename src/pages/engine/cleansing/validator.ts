/*
 * @Author: liuyue
 * @Date: 2023-09-19 16:09:28
 * @LastEditors: liuyue
 * @LastEditTime: 2024-06-21 18:24:34
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import type { CleanApi } from '@/api/engine'

import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'engine'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'engine',
  })
}

/**
 * 数据清洗校验器
 * @param _rule
 * @param v
 * @returns
 */
export const CleansValidator = (_rule: any, v: CleanApi.cleansProps) => {
  if (!v) {
    return Promise.resolve()
  }

  if (!v.productKey) {
    return Promise.reject(new Error(t('$请选择产品$')))
  }
  if (!v.propertyFilter?.propertyIdentifier) {
    return Promise.reject(new Error(t('$请选择属性名称$')))
  }
  if (!v.propertyFilter?.operator) {
    return Promise.reject(new Error(t('$请选择对比策略$')))
  }
  if (!v.propertyFilter?.value && v.propertyFilter?.value !== 0) {
    return Promise.reject(new Error(t('$请填写/选择属性对比值$')))
  }
  return Promise.resolve()
}

/**
 * 数据去重校验器
 * @param _rule
 * @param v
 * @returns
 */
export const RepearsValiator = (_rule: any, v: CleanApi.RepearsProps) => {
  if (!v) {
    return Promise.resolve()
  }
  if (!v.productKey) {
    return Promise.reject(new Error(t('$请选择产品$')))
  }
  return Promise.resolve()
}
