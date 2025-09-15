/*
 * @Author: linqibin
 * @Date: 2023-05-09 09:11:01
 * @LastEditors: liuyue
 * @LastEditTime: 2024-10-08 09:37:42
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Cookies from 'js-cookie'
import { CryptoAES } from './crypto'
/**
 * 获取登录凭证
 * @returns
 */
export const getAuthorization = () => {
  const token = Cookies.get('access_token')
  if (!token) {
    return
  }
  return {
    token,
    auth: `${CryptoAES.decrypt(token)}`,
  }
}

/**
 * 生成uuid
 * @returns
 */
export const getUUID = () => {
  const s = []
  const hexDigits = '0123456789abcdef'
  for (let i = 0; i < 36; i++) {
    const start = Math.floor(Math.random() * 0x10)
    s[i] = hexDigits.substring(start, start + 1)
  }
  s[14] = '4'
  const start = (+s[19] & 0x3) | 0x8
  s[19] = hexDigits.substring(start, start + 1)
  s[8] = s[13] = s[18] = s[23] = ''

  const uuid = s.join('')
  return uuid
}

/**
 * 将map转成 options下拉选择列表
 * @param map
 * @returns
 */
export const generateMapToOptions = (map: Map<React.Key, string>) => {
  return [...map.entries()].map(([value, label]) => ({ value, label }))
}
/**
 * 将对象转成 options 下拉选择列表
 * @param obj
 * @returns
 */
export const generateObjToOptions = (obj: Record<string, string>) => {
  return Object.entries(obj).map(([value, label]) => ({ value: `${value}`, label }))
}

/** */
export const createWebWorker = (fn: any) => {
  const blob = new Blob([`(${fn.toString()})()`])
  const worker = new Worker(URL.createObjectURL(blob), { type: 'module' })
  return worker
}

/**
 *
 * @param path @/assets/img
 * @returns
 */
const images = import.meta.glob('/src/assets/img/**', { eager: true })
export const requireImage = (path: string) => {
  // return new URL(path.replace('@', '..'), import.meta.url).href
  // @ts-ignore
  return images[path.replace('@', '/src')]?.default
}
