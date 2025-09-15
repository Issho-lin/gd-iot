/*
 * @Author: linqibin
 * @Date: 2023-05-08 17:53:33
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-08 17:53:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export default class Color {
  public static Rgba(alpha: number) {
    const r = Math.floor(Math.random() * 255)
    const g = Math.floor(Math.random() * 255)
    const b = Math.floor(Math.random() * 255)
    return `rgba(${r},${g},${b},${alpha})`
  }
  public static Hex() {
    const r = Math.floor(Math.random() * 255)
    const g = Math.floor(Math.random() * 255)
    const b = Math.floor(Math.random() * 255)
    return '#' + r.toString(16) + g.toString(16) + b.toString(16)
  }
  public static Hsla() {
    const angle = Math.floor(Math.random() * 360)
    return 'hsla(' + angle + ',100%,50%,1)'
  }
}
