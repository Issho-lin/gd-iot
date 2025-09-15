/*
 * @Author: linqibin
 * @Date: 2023-05-11 11:31:02
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-12 15:40:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { ProjectTypesMap } from '@/constans/project'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
export const _columns = [
  {
    key: 'projectName',
    title: t('$项目名称$'),
    ellipsis: true,
  },
  {
    key: 'projectCode',
    title: t('$项目编码$'),
    ellipsis: true,
  },
  {
    key: 'projectType',
    title: t('$项目类型$'),
    ellipsis: true,
    render: (test: number) => {
      return ProjectTypesMap.get(test) ?? '--'
    },
  },
  {
    key: 'street',
    title: t('$项目地址$'),
    ellipsis: true,
  },
  {
    key: 'orgName',
    title: t('$关联机构$'),
    ellipsis: true,
  },
]
