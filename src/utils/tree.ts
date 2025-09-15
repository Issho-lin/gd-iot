/*
 * @Author: linqibin
 * @Date: 2023-05-09 14:47:47
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-15 14:17:21
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
/**
 *
 * @param treeData
 * @returns
 */
export const buildTreeOffSpringMap = (treeData: any) => {
  const data: any = {}
  function loop(list: any[], parent?: any) {
    return list?.map(({ children, value, title }) => {
      const node: any = (data[value] = {
        parent,
        value,
        title,
      })
      node.children = loop(children, node)
      return node
    })
  }
  loop(treeData)
  return data
}

export const reconcileParent = (tree: { value: any; parent: any }, arr: any[]) => {
  if (!tree) {
    return arr
  }
  arr.push(tree.value)
  if (tree.parent) {
    reconcileParent(tree.parent, arr)
  }
  return arr
}

export const reconcileChildren = (tree: any, arr: any[]) => {
  if (!tree) {
    return arr
  }
  for (const item of tree) {
    arr.push(item.value)
    if (Array.isArray(item.children) && item.children.length > 0) {
      reconcileChildren(item.children, arr)
    }
  }
  return arr
}

/**
 * 构建机构树
 * @param data
 * @returns
 */
export const buildOrgTree: any = (data: any[]) => {
  return data?.map((item) => ({
    title: item.orgId === 1 ? t('$全国$') : item.orgName,
    value: item.orgId,
    key: item.orgId,
    orgId: item.orgId,
    orgType: item.orgType,
    parentId: item.parentId,
    sort: item.sort,
    children: buildOrgTree(item.children),
    isLeaf: !item.children?.length,
  }))
}

function capitalizeFirstLetter(string: string) {
  if (!string) return string // 检查是否为空字符串或其他无效输入
  return string.charAt(0).toUpperCase() + string.slice(1)
}

/**
 * 构建菜单树
 * @param data
 * @param name
 * @param id
 * @returns
 */
export const buildMenuTree: any = (data: any[], name = '', id = '') => {
  return data?.map((item) => {
    const grandName = `${name}${name ? '/' : ''}${item.parentName}`
    const grandId = `${id}${id ? '/' : ''}${item.parentId}`
    return {
      ...item,
      title:
        item.resType === 'operate'
          ? i18n.language === 'zh_CN'
            ? item.resName
            : capitalizeFirstLetter(item.resCode)
          : i18n.language === 'zh_CN'
          ? item.resName
          : item.enName,
      value: item.resId,
      key: item.resId,
      isLeaf: !item.children?.length,
      grandName,
      grandId,
      children: buildMenuTree(item.children, grandName, grandId),
    }
  })
}
