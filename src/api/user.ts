import { GET, POST } from '@/api/request'

export type ResUserInfo = {
  userId: number
  realName: string
  loginName: string
  headPhoto: string
  imagePath: string
  mobile: string
  email: string
  roleNames: string
  projectNames: string
  projectNum: number
  lastLoginTime: string
}
/**
 * 获取个人信息
 * @returns
 */
export const getUserInfo = () => {
  return GET<ResUserInfo>('/system/gdUser/personInfo')
}

export type ReqUpdateUserPass = {
  oldPass: string
  newPass: string
  confirmPass: string
}
/**
 * 修改密码
 * @param params
 * @returns
 */
export const updateUserPass = (params: ReqUpdateUserPass) => {
  return POST('/system/gdUser/updatePass', params)
}

export type ReqUpdateUserInfo = {
  realName?: string
  headPhoto?: string
}
/**
 * 修改昵称或头像
 * @param params
 * @returns
 */
export const updateUserInfo = (params: ReqUpdateUserInfo) => {
  return POST('/system/gdUser/upPersonInfo', params)
}
