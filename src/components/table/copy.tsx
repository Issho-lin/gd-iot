/*
 * @Author: linqibin
 * @Date: 2023-05-08 11:45:00
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-27 16:27:52
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useRef, useMemo, useState, useCallback } from 'react'
import { Tooltip, Typography } from 'antd'
import { CopyOutlined } from '@ant-design/icons'
import { useResize } from '@hooks'
import React from 'react'
import { useTranslation } from 'react-i18next'
const TdWithCopy: React.FC<{
  style?: React.CSSProperties
  padding?: number
  placement?: any
  children?: React.ReactNode
  copyable?: boolean
}> = ({ children, style, padding = 0, placement = 'topLeft', copyable = true }) => {
  const { t } = useTranslation('components')
  const ref = useRef<HTMLSpanElement>(null)
  const [ellipsis, setEllipsis] = useState(false)
  const getEllipsis = useCallback(() => {
    if (!children) {
      return
    }
    const { current } = ref
    if (!current) {
      return
    }
    const { width } = current.getBoundingClientRect()
    const { parentElement } = current
    if (!parentElement) {
      return
    }
    const { width: maxWidth } = parentElement?.getBoundingClientRect()
    if (width > maxWidth - padding) {
      setEllipsis(true)
    } else {
      setEllipsis(false)
    }
  }, [children, padding])
  useResize(getEllipsis, {
    immediately: true,
  })
  const title = useMemo(() => {
    if (!ellipsis) {
      return null
    }
    return (
      <Typography.Paragraph
        copyable={
          !!copyable
            ? {
                tooltips: false,
                icon: <CopyOutlined title={t('$复制$')} />,
              }
            : false
        }
        style={{
          marginBottom: 0,
          ...style,
        }}
      >
        {children}
      </Typography.Paragraph>
    )
  }, [children, copyable, ellipsis, style, t])
  return (
    <Tooltip title={title} placement={placement} color="#ffffff">
      <span ref={ref}>{children}</span>
    </Tooltip>
  )
}
export default TdWithCopy
