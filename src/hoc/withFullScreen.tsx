/*
 * @Author: linqibin
 * @Date: 2021-12-22 17:09:24
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-19 18:04:06
 * @Description: 全屏
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import React, { cloneElement, useCallback, useEffect, useImperativeHandle, useMemo } from 'react'
import throttle from 'lodash/throttle'

interface PropsType extends JSX.IntrinsicAttributes {
  el?: HTMLElement | null
  onClick?: (isFull: boolean) => void
  onCheck?: (isFull: boolean) => void
}

export function useChcekFull() {
  const checkFull = useCallback(() => {
    // firfox
    if (document.mozFullScreen !== undefined) {
      return document.mozFullScreen
    }
    // chrome, edge
    if (document.webkitIsFullScreen !== undefined) {
      return document.webkitIsFullScreen
    }
    // ie
    return document.msFullscreenElement !== null
  }, [])
  return {
    checkFull,
  }
}

const withFullScreen = (node: React.ReactElement) => {
  return React.forwardRef(
    ({ el = document.documentElement, onClick, onCheck, ...props }: PropsType, ref: any) => {
      const { checkFull } = useChcekFull()
      const handleClick = useMemo(() => {
        return throttle(
          () => {
            try {
              const isFull = checkFull()
              if (onClick?.(isFull)) {
                return
              }
              if (isFull) {
                // 退出全屏
                const doc = document
                const efs =
                  doc.exitFullscreen ||
                  doc.webkitCancelFullScreen ||
                  doc.mozCancelFullScreen ||
                  doc.msExitFullscreen
                if (efs) {
                  efs.call(doc)
                }
              } else {
                if (!el) {
                  return
                }
                // 全屏
                const rfs =
                  el.requestFullscreen ||
                  el.webkitRequestFullScreen ||
                  el.mozRequestFullScreen ||
                  el.msRequestFullscreen
                if (rfs) {
                  rfs.call(el)
                }
              }
            } catch (err) {}
          },
          500,
          {
            trailing: false,
          },
        )
      }, [checkFull, el, onClick])

      const onResize = useCallback(() => {
        const isFull = checkFull()
        onCheck?.(isFull)
      }, [checkFull, onCheck])

      useEffect(() => {
        window.addEventListener('resize', onResize)
        return () => {
          window.removeEventListener('resize', onResize)
        }
      }, [onResize])

      useImperativeHandle(ref, () => ({
        handleClick,
      }))

      return cloneElement(node, { ...props, onClick: handleClick })
    },
  )
}
export default withFullScreen
