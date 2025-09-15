/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:20:01
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-04 16:42:05
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { generateMapToOptions } from '@/utils/tools'

/**
 * 标签类型
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'constans'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'constans',
  })
}
export const TagTypeMap = new Map([
  ['DEVICE', t('$设备标签$')],
  ['PRODUCT', t('$产品标签$')],
])
/**
 * 标签类型下拉列表
 */
export const TagTypeOpt = generateMapToOptions(TagTypeMap)
