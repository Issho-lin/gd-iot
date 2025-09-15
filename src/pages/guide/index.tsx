/* eslint-disable react/no-array-index-key */
/*
 * @Author: liuyue
 * @Date:  2023-05-11 09:32:48
 * @LastEditors: liuyue
 * @LastEditTime: 2024-04-24 16:47:19
 * @Description: 引导页
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { BasicApi, LoginApi } from '@api'
import { useQuery } from '@tanstack/react-query'
import NormalGuide from './normal'
import ShowGuide from './show'
import { useUserStore } from '@store/user'
import { useCallback, useEffect, useState } from 'react'
import UpdatePassword from '../login/password'

const Guide: React.FC = () => {
  const { data: isShow } = useQuery(['appPage'], async () => {
    const res: any = await BasicApi.getSystemInfo()
    const environment = res?.data?.environment
    return environment && ['uat', 'k8s-test', 'show']?.includes(environment)
  })

  //初次登录修改密码
  const [visible, setVisible] = useState(false)
  const [isFirstLicense] = useUserStore((state) => [state.isFirstLicense])

  const success = useCallback(async () => {
    setVisible(false)
    const res = await LoginApi.logout()
    const { code } = res
    if (code === 200) {
      location.href = '/login'
    }
  }, [])

  useEffect(() => {
    if (isFirstLicense) {
      setVisible(true)
    }
  }, [isFirstLicense])

  return (
    <div>
      {isShow ? <ShowGuide /> : <NormalGuide />}
      <UpdatePassword visible={visible} success={success} />
    </div>
  )
}
export default Guide
