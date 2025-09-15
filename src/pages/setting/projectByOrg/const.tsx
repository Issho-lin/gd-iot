/*
 * @Author: linqibin
 * @Date: 2023-05-10 16:54:59
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-25 10:56:47
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
import { Status } from '@components'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
export const projectTypeOptions = [
  {
    label: t('$自建项目$'),
    value: 'IOT',
  },
  {
    label: t('$智慧空间操作系统$'),
    value: 'GEMDALE_CLOUD',
  },
]
export const _columns = [
  {
    key: 'projectName',
    title: t('$项目名称$'),
    ellipsis: true,
  },
  {
    key: 'orgName',
    title: t('$项目组织$'),
    ellipsis: true,
    render: (test: string, record: any) => {
      return record?.orgId === 1 ? t('$全国$') : test
    },
  },
  {
    key: 'projectCode',
    title: t('$项目编码$'),
    ellipsis: true,
  },
  {
    key: 'street',
    title: t('$项目地址$'),
    ellipsis: true,
    render: (test: string, record: any) => {
      return `${record.regionInfo || ''}${test || ''}`
    },
  },
  {
    key: 'sourceType',
    title: t('$项目类型$'),
    ellipsis: true,
    render: (test: string) => {
      return projectTypeOptions.filter((item) => item.value === test)[0]?.label
    },
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
  },
  {
    key: 'status',
    title: t('$状态$'),
    ellipsis: true,
    render: (test: number) => {
      return (
        <Status
          status={test}
          label={test === 1 ? t('$使用中$') : t('$已冻结$')}
          statusStyleMap={{
            green: [1],
            red: [0],
          }}
        />
      )
    },
  },
]
export const reconcileParentNode = (tree: any, id: number) => {
  let parentNode = null
  function loop(_tree: any) {
    for (const item of _tree) {
      if (item.orgId === id) {
        break
      }
      if (Array.isArray(item.children) && item.children.length > 0) {
        parentNode = item
        loop(item.children)
      }
    }
  }
  loop(tree)
  return parentNode
}
export const basicInfo = [
  {
    label: t('$项目名称$'),
    value: 'projectName',
  },
  {
    label: t('$项目编号$'),
    value: 'projectCode',
  },
  {
    label: t('$项目类型$'),
    value: 'sourceType',
    // option: projectTypeOptions,
  },
  {
    label: t('$项目组织$'),
    value: 'orgName',
  },
  {
    label: t('$项目地址$'),
    value: 'regionInfo',
  },
  {
    label: t('$项目详细地址$'),
    value: 'street',
  },
  {
    label: t('$项目管理员$'),
    value: 'managerName',
  },
  {
    label: t('$管理员联系方式$'),
    value: 'telephone',
  },
  {
    label: t('$说明$'),
    value: 'remarks',
  },
]
export const _appColumns = [
  {
    key: 'thirdAppName',
    title: t('$第三方应用名称$'),
    ellipsis: true,
  },
  {
    key: 'thirdManagerName',
    title: t('$第三方应用负责人$'),
    ellipsis: true,
  },
]
export const _userColumns = [
  {
    key: 'userName',
    title: t('$用户名称$'),
    ellipsis: true,
  },
  {
    key: 'mobile',
    title: t('$用户联系方式$'),
    ellipsis: true,
  },
]
