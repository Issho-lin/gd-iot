/*
 * @Author:liuyue
 * @Date: 2023-05-10 14:26:44
 * @LastEditors: liuyue
 * @LastEditTime: 2024-12-26 09:08:43
 * @Description: 侧边菜单
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import { useCallback, useMemo } from 'react'
import type { MenuProps } from 'antd'
import { Menu } from 'antd'
import { Icon, TdWithCopy } from '@/components'
import type { ResMenuType } from '@/api/common'
import { useUserResStore } from '@store/user'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LicenseApi, LoginApi } from '@api'
import { useSystemStore } from '@store/system'

const $Icon: React.FC<{
  code: string
  level: number
}> = ({ code, level }) => {
  const icon = useMemo(() => {
    if (level < 3 && code?.includes('.')) {
      const arr = code.split('.')
      return arr[arr.length - 1]
    }
    return ''
  }, [code, level])
  return (
    <Icon
      name={icon}
      size={level === 1 ? 18 : 16}
      color={level === 1 ? '#579CF9' : '#92c0fc'}
      className="ant-menu-item-icon"
    />
  )
}

const SubMenu: React.FC = () => {
  const navigate = useNavigate()
  const [systemInfo] = useSystemStore((state) => [state.systemInfo])
  const { i18n } = useTranslation()
  const [resMenu] = useUserResStore((state) => [state.resMenu])

  const { pathname } = useLocation()

  const defaultOpenKeys = useMemo(() => {
    return ['/' + pathname.split('/')[1]]
  }, [pathname])

  const logout = useCallback(async () => {
    const res = await LoginApi.logout()
    const { code } = res
    if (code === 200) {
      location.href = '/login'
    }
  }, [])

  const validLincense = useCallback(
    async (url: string) => {
      const res: any = await LicenseApi.validLincense()
      if (res?.code === 200 && !res?.data?.valid) {
        logout()
      }
      if (res?.code === 200 && res?.data?.valid) {
        navigate(url)
      }
    },
    [logout, navigate],
  )

  const gotoUrl = useCallback(
    (url: string) => {
      if (systemInfo?.nodeType === 'EDGE') {
        validLincense(url)
      } else {
        navigate(url)
      }
    },
    [navigate, systemInfo?.nodeType, validLincense],
  )

  const renderItems = useCallback(
    (menu: ResMenuType[], level = 1): MenuProps['items'] => {
      return menu.map((item) => {
        const content = (
          <div onClick={() => !item.children?.length && gotoUrl(item.resUrl)}>
            <TdWithCopy copyable={false}>
              {i18n.language === 'zh_CN' ? item.resName : item.enName}
            </TdWithCopy>
          </div>
        )
        return {
          key: item.resUrl ?? item.resId,
          label: content,
          icon: <$Icon code={item.resCode} level={level} />,
          children: !!item.children?.length ? renderItems(item.children, level + 1) : null,
        }
      })
    },
    [gotoUrl, i18n.language],
  )

  return (
    <Menu
      mode="inline"
      items={renderItems(resMenu)}
      selectedKeys={[pathname]}
      defaultOpenKeys={defaultOpenKeys}
    />
  )
}

export default SubMenu
