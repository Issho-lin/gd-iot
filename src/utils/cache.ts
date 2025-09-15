/*
 * @Author: linqibin
 * @Date: 2023-05-06 16:10:52
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-06 16:11:37
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

const PREFIX = 'gdiot_'

export default class Cache {
  public static set(k: string, v: string | Record<string, any>) {
    const value = typeof v === 'string' ? v : JSON.stringify(v)
    localStorage.setItem(PREFIX + k, value)
  }
  public static get(k: string) {
    const value = localStorage.getItem(PREFIX + k)
    if (!value) {
      return null
    }
    if (!isNaN(Number(value))) {
      return value
    }
    try {
      return JSON.parse(value)
    } catch (err) {
      return value
    }
  }
  public static remove(k: string) {
    localStorage.removeItem(PREFIX + k)
  }
  public static clear(regExp?: RegExp) {
    Object.keys(localStorage)
      .filter(
        (k) =>
          k.startsWith(PREFIX) &&
          k !== `${PREFIX}pass` &&
          k !== `${PREFIX}language` &&
          (!regExp || regExp.test(k)),
      )
      .forEach((k) => localStorage.removeItem(k))
  }
}
