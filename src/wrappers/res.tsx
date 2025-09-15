/*
 * @Author: linqibin
 * @Date: 2023-05-15 14:26:03
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-19 09:25:02
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useWidgetStore } from '@store/widget'
import { useUserResStore, useUserStore } from '@store/user'
import { useQuery } from '@tanstack/react-query'
import { CommonApi } from '@api'
import { useLocation } from 'react-router-dom'
import { useCodeMapStore } from '@store/codeMap'
import { useSystemStore } from '@store/system'

interface IP {
  children: React.ReactNode
}

const ResWrapper: React.FC<IP> = ({ children }) => {
  const { pathname } = useLocation()
  const setWidgets = useWidgetStore((state) => state.setWidgets)
  const getUserInfo = useUserStore((state) => state.getUserInfo)
  const [getSystemInfo] = useSystemStore((state) => [state.getSystemInfo])

  const [menuMap, getUserRes] = useUserResStore((state) => [state.menuMap, state.getUserRes])
  const getCodeMap = useCodeMapStore((state) => state.getCodeMap)
  const { resId } = menuMap.get(pathname) ?? {}
  // 获取用户资源
  useQuery(['userRes'], async () => {
    return await getUserRes()
  })
  // 获取用户信息
  useQuery(['userInfo'], async () => {
    return await getUserInfo()
  })
  // 获取已授权控件
  useQuery(['authWidget', resId], async () => {
    if (!resId) {
      return null
    }
    const res = await CommonApi.getAuthWidgets({ resId })
    const { code, data } = res
    if (code === 200) {
      setWidgets(data.operate ?? [])
    }
    return data
  })

  //获取状态码映射
  useQuery(['codeMapInfo'], async () => {
    return await getCodeMap()
  })
  //获取系统logo及名称
  useQuery(['systemInfo'], async () => {
    return await getSystemInfo()
  })

  return <>{children}</>
}

export default ResWrapper
