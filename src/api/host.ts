/*
 * @Author: linqibin
 * @Date: 2023-05-05 11:50:22
 * @LastEditors: liuyue
 * @LastEditTime: 2024-01-29 11:01:11
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
const { VITE_APP_ENV } = import.meta.env

const env = '/api'
let ws = 'ws'

if (VITE_APP_ENV !== 'local' && location.protocol === 'https:') {
  ws = 'wss'
}

console.log(VITE_APP_ENV, env)

export default {
  env,
  ws,
}
