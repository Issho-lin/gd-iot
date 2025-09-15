/*
 * @Author: liuyue
 * @Date: 2024-04-02 15:12:30
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-20 18:13:05
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

// 引入解析xlsx文件数据的包
import ReadXlsxFile from 'read-excel-file'
// 引入转换解析数据的包
import ConvertToJson from 'read-excel-file/schema'
import * as XLSX from 'xlsx'

export default async function XlsxToData(
  file: Blob | ArrayBuffer | File,
  titleRows = 0,
  emptyItem: any,
  keyProp: any,
) {
  try {
    // 解析excel文件为Array
    const fileXlsx = await ReadXlsxFile(file)

    // 去除第一行文案数据
    // fileXlsx.shift()

    // 判断解析出来的数据是否是 Array
    if (!(Array.isArray(fileXlsx) && fileXlsx.length)) return []

    // 处理数据项的默认值
    const emptyStmp = { ...emptyItem }
    // 截取数据体
    const xlsxData = fileXlsx.splice(titleRows)

    // xlsx转换JSON数据
    // @ts-ignore
    const { rows } = ConvertToJson(xlsxData, keyProp)

    console.log(rows)

    // 转换后的数据
    const list = rows?.map((row: any, index: any) => Object.assign({ index }, emptyStmp, row))
    // 返回解析处理后的数据
    return list
  } catch (error) {
    // 文件解析失败，返回 null
    return null
  }
}

export function openDownloadDialog(url: any, saveName: string) {
  let urls = url
  if (typeof url === 'object' && url instanceof Blob) {
    urls = URL.createObjectURL(url) // 创建blob地址
  }
  const aLink = document.createElement('a')
  aLink.href = urls
  aLink.download = saveName || '' // HTML5新增的属性，指定保存文件名，可以不要后缀，注意，file:///模式下不会生效
  let event
  if (window.MouseEvent) event = new MouseEvent('click')
  else {
    event = document.createEvent('MouseEvents')
    event.initMouseEvent(
      'click',
      true,
      false,
      window,
      0,
      0,
      0,
      0,
      0,
      false,
      false,
      false,
      false,
      0,
      null,
    )
  }
  aLink.dispatchEvent(event)
}

//  将一个sheet转成最终的excel文件的blob对象，然后利用URL.createObjectURL下载
export function sheet2blob(sheet: any, sheetName?: string | undefined) {
  const sheetNames = sheetName || 'sheet1'
  const workbook = {
    SheetNames: [sheetNames],
    Sheets: {},
  }
  // @ts-ignore
  workbook.Sheets[sheetNames] = sheet
  // 生成excel的配置项
  const wopts = {
    bookType: 'xlsx', // 要生成的文件类型
    bookSST: false, // 是否生成Shared String Table，官方解释是，如果开启生成速度会下降，但在低版本IOS设备上有更好的兼容性
    type: 'binary',
  }
  // @ts-ignore
  const wbout = XLSX.write(workbook, wopts)
  const blob = new Blob([s2ab(wbout)], { type: 'application/octet-stream' })
  // 字符串转ArrayBuffer
  function s2ab(s: string) {
    const buf = new ArrayBuffer(s.length)
    const view = new Uint8Array(buf)
    for (let i = 0; i !== s.length; ++i) view[i] = s.charCodeAt(i) & 0xff
    return buf
  }
  return blob
}
