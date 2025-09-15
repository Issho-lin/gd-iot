/*
 * @Author: linqibin
 * @Date: 2021-11-29 09:20:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-05-09 10:44:05
 * @Description: 文件相关公共处理方法
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import { message } from 'antd'
import { reject } from 'lodash'

// 二进制容器
const getUnit8Arr = (dataUrl: string) => {
  const arr = dataUrl.split(',')
  const mime = arr[0].match(/:(.*?);/)?.[1]
  const bstr = window.atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return { u8arr, mime }
}

// dataURL转blob
export const dataUrlToBlob = (dataUrl: string) => {
  const unit8 = getUnit8Arr(dataUrl)
  return new Blob([unit8.u8arr], { type: unit8.mime })
}

// dataUrl转file
export const dataUrlToFile = (dataUrl: string, fileName: string) => {
  const unit8 = getUnit8Arr(dataUrl)
  return new File([unit8.u8arr], fileName, { type: unit8.mime })
}

// blob转file
export const blobToFile = (blob: Blob) => {
  return new File([blob], blob.name, { type: blob.type })
}

export const linkDownload = (url: string, fileName: string) => {
  const a = document.createElement('a')
  // const e = document.createEvent('MouseEvents')
  // e.initEvent('click', false, false)
  a.href = url
  // a.target = '_blank'
  // 对于blob，edge必须有download属性，且普通url只有edge可以指定文件名
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  // a.dispatchEvent(e)
  document.body.removeChild(a)
}

export const downloadAsBuffer = async (url: string, fileName: string) => {
  const res = await fetch(url, {
    method: 'get',
    // @ts-ignore
    responseType: 'arraybuffer',
  })
  if (res.status !== 200) {
    return res.json()
  }
  const blob = await res.arrayBuffer()
  const data = new Blob([blob], {
    type: 'application/octet-stream',
    // @ts-ignore
    'Content-Disposition': 'attachment',
  })
  const link = window.URL.createObjectURL(data)
  linkDownload(link, fileName)
  window.URL.revokeObjectURL(link)
}

export const dispatchDownload = (data: any, fileName: string) => {
  if (
    navigator.userAgent.includes('Firefox') &&
    (fileName.includes('.pdf') || fileName.includes('.mp4')) &&
    typeof data === 'string'
  ) {
    downloadAsBuffer(data, fileName)
    return
  }
  // ie
  if (window.navigator.msSaveBLob && typeof data === 'object') {
    return window.navigator.msSaveBLob(data, fileName)
  }
  const url = typeof data === 'string' ? data : window.URL.createObjectURL(data)
  linkDownload(url, fileName)
}

// 下载excel
export const downloadExcel = (res: { data: any; fileName: string }) => {
  const { data, fileName } = res
  if (!data) {
    message.info('文件为空，无法下载')
    return
  }
  dispatchDownload(data, fileName)
}

// 下载图片
export const downloadImage = (data: any, name: string) => {
  if (!data) {
    message.info('图片为空，无法下载')
    return
  }
  dispatchDownload(data, name)
}

// file转base64
export const fileToBase64 = (file: File) => {
  return new Promise<string | ArrayBuffer | null>((resolve) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      resolve(reader.result)
    })
    reader.readAsDataURL(file)
  })
}

export const fileToText = (file: File) => {
  return new Promise<any>((resolve) => {
    const reader = new FileReader()
    reader.addEventListener('load', (e) => {
      try {
        const data = e?.target?.result
        resolve(data)
      } catch (err: any) {
        reject(err)
      }
    })
    reader.readAsText(new Blob([file]), 'utf-8')
  })
}

// jsonl文件转json
export const fileTojson = (file: File) => {
  return new Promise<any>((resolve) => {
    const reader = new FileReader()
    reader.addEventListener('load', (e) => {
      try {
        const text = e?.target?.result
        const lines = text?.split('\n') // 将文件内容按行分割

        const ary: any[] = []

        lines.forEach((line: string) => {
          if (line) {
            try {
              const json = JSON.parse(line) // 解析每一行的JSON
              ary.push(json)
            } catch (error) {
              console.error('解析错误：', error)
            }
          }
        })

        resolve(ary)
      } catch (err: any) {
        reject(err)
      }
    })
    reader.readAsText(new Blob([file]), 'utf-8')
  })
}
