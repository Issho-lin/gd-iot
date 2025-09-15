/*
 * @Author: linqibin
 * @Date: 2023-05-04 17:46:02
 * @LastEditors: liuyue
 * @LastEditTime: 2024-05-09 09:33:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import { getAuthorization } from '@/utils/tools'
import { Navigate } from 'react-router-dom'
import ResWrapper from './res'
import { useUserResStore } from '@store/user'
import { useEffect, useMemo } from 'react'
import { LoginApi } from '@api'

interface IP {
  children: React.ReactNode
}

const AuthWrapper: React.FC<IP> = ({ children }) => {
  const [resMenu] = useUserResStore((state) => [state.resMenu])

  const token = getAuthorization()
  const noAuth = useMemo(() => {
    if (window.location.pathname === '/document') return false

    if (resMenu?.length === 0) return false
    if (window.location.pathname === '/document') return false

    const resPathMenu: string[] = []

    resMenu?.forEach((item) => {
      resPathMenu.push(item?.resUrl)
      item?.children?.forEach((c) => {
        resPathMenu.push(c?.resUrl)
      })
    })
    return !resPathMenu?.includes(window.location.pathname)
  }, [resMenu])

  useEffect(() => {
    if (noAuth && !!token) {
      LoginApi.logout()
    }
  }, [noAuth, token])

  if (!token || noAuth) {
    return <Navigate to="/login" />
  }
  return <ResWrapper>{children}</ResWrapper>
}
export default AuthWrapper
