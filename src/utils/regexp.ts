/*
 * @Author: linqibin
 * @Date: 2023-05-08 18:50:40
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-26 17:06:12
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export const RegExps = {
  number: /^[0-9]*$/,
  integer: /^[+]{0,1}(\d+)$/,
  figure: /^([1-9]\d*|0)(\.\d{1,100})?$/,
  rationalNumber: /^(-)?([1-9]\d*|0)(\.\d{1,100})?$/,
  char: /^[A-Za-z]+$/,
  upChar: /[A-Z]/,
  chinese: /^[\u4e00-\u9fa5]+$/gi,
  hasChinese: /[\u4E00-\u9FA5\uF900-\uFA2D]/,
  mobile: /^1[3456789]{1}[0-9]{9}$/,
  phone: /^([+][0-9]{2,3}[-])?(\(\d{3,4}\)|\d{3,4}-|\s)?\d{6,8}$/,
  numChar: /^[A-Za-z0-9]+$/,
  blankSpace: /\s/,
  email: /^([a-zA-Z0-9_-])+@([a-zA-Z0-9_-])+(.[a-zA-Z0-9_-])+/,
  password: /^[0-9A-Za-z]{6,20}$/,
  json: /\{"([a-zA-Z_]+)":(.+)\}/,
  /** 中英文，数字 */
  cnEnNum: /^[a-zA-Z0-9\u4e00-\u9fa5]+$/,
  idCard:
    /^[1-9]\d{7}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}$|^[1-9]\d{5}[1-9]\d{3}((0\d)|(1[0-2]))(([0|1|2]\d)|3[0-1])\d{3}([0-9]|X)$/,
  licencePlate:
    /(^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领A-Z]{1}[A-Z]{1}(([0-9]{5}[DF])|([DF]([A-HJ-NP-Z0-9])[0-9]{4}))$)|(^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领A-Z]{1}[A-Z]{1}[A-HJ-NP-Z0-9]{4}[A-HJ-NP-Z0-9挂学警港澳]{1}$)/,
}
