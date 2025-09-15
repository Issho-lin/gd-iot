/*
 * @Author: linqibin
 * @Date: 2022-12-12 17:12:28
 * @LastEditors: linqibin
 * @LastEditTime: 2022-12-12 17:21:18
 * @Description:
 *
 * Copyright (c) 2022 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export default class Downloader {
  private blob: Blob
  constructor(data: string) {
    this.blob = new Blob([data], { type: 'text/plain' })
  }
  load(fileName: string) {
    const a = document.createElement('a')
    const url = window.URL.createObjectURL(this.blob)
    a.href = url
    a.download = fileName
    a.click()
    window.URL.revokeObjectURL(url)
    a.remove()
  }
}
