/*
 * @Author: linqibin
 * @Date: 2023-05-05 11:36:21
 * @LastEditors: liuyue
 * @LastEditTime: 2024-04-24 16:31:40
 * @Description: 登录api
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { POST } from '@/api/request'

export type ReqLogin = {
  username: string
  access: string
}

export type ResLogin = {
  accessToken: string
  expiresIn: number
  code: number
  userId: number
  userType: number
  lastTime: string
  initPwdStatus: number
}
/**
 * 登录接口
 * @param ReqLogin
 * @returns ResLogin
 */
export const login = (params: ReqLogin) => {
  const res: Promise<ResLogin> = POST('/authcenter/auth2/oauth/token', {
    ...params,
    grantType: 'web',
  }) as any
  return res
}

/**
 * 退出登录接口
 * @param ReqLogin
 * @returns ResLogin
 */
export const logout = () => {
  return POST('/system/gdUser/logout')
}
