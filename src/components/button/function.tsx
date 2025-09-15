/*
 * @Author: linqibin
 * @Date: 2023-05-08 10:28:35
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-18 09:20:47
 * @Description: 功能按钮
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { cloneElement, useMemo } from 'react'
import { useWidgetStore } from '@store/widget'
import { useUserStore } from '@store/user'
import type { Widgets } from '@/constans/widgets'
import { WidgetsOpt } from '@/constans/widgets'
import { Button } from '@components'
import { ConfigProvider } from 'antd'

interface IP {
  code: `${Widgets}`[]
  onClick?: (type: string) => void
  render?: Record<string, React.ReactElement>
  showCount?: number
  children?: React.ReactNode
}

const FuncButton: React.FC<IP> = ({ code, children, render, showCount, onClick }) => {
  const widgets = useWidgetStore((state) => state.widgets)

  const userType = useUserStore((state) => state.userType)

  const data = useMemo(() => {
    if (+userType === 0) {
      return WidgetsOpt.filter((item) => {
        return code.includes(item.value as `${Widgets}`)
      }).map((item) => ({
        resId: item.value,
        resCode: item.value,
        resName: item.label,
      }))
    }
    return widgets
      ?.filter((item) => {
        return code.includes(item.resCode as `${Widgets}`)
      })
      .sort((a, b) => a.sort - b.sort)
  }, [code, userType, widgets])

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#7DD4F2',
        },
      }}
    >
      <Button.Series showCount={showCount}>
        {children}
        {data?.map((item) => {
          if (render && item.resCode in render) {
            return cloneElement(render[item.resCode], { key: item.resId })
          }
          return (
            <Button
              key={item.resId}
              type="primary"
              icon={item.resCode}
              onClick={() => {
                onClick?.(item.resCode as string)
              }}
            >
              {item.resName}
            </Button>
          )
        })}
      </Button.Series>
    </ConfigProvider>
  )
}
export default FuncButton
