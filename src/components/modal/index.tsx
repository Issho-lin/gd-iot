/*
 * @Author: linqibin
 * @Date: 2023-05-08 14:56:03
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-10 14:48:06
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import React, { useEffect, useMemo } from 'react'
import { Modal as AntdModal } from 'antd'
import type { ModalProps } from 'antd'
import cx from 'classnames'
import Dragm from '../dragm'
import './index.less'

export class ModalDrag extends React.Component<{
  title: React.ReactNode
  modalDom: HTMLElement | null
  open?: boolean
  id?: number
}> {
  // minY = '0'
  updateTransform = (ts: string) => {
    if (!this.props.modalDom) {
      return
    }
    this.props.modalDom.style.transform = ts
  }
  render() {
    const { title, open, id } = this.props
    if (!open) {
      return null
    }
    return (
      <Dragm updateTransform={this.updateTransform}>
        <div id={`title-${id}`} style={{ height: '100%' }}>
          {title}
        </div>
      </Dragm>
    )
  }
}

const Modal: React.FC<ModalProps> = ({ open, title, ...rest }) => {
  const id = useMemo(() => {
    return new Date().getTime()
  }, [])

  const wrap = useMemo(() => {
    if (open) {
      // 打开弹窗再次获取dom
      return document.querySelector(`.modal-${id} .ant-modal`) as HTMLElement
    }
    return document.querySelector(`.modal-${id} .ant-modal`) as HTMLElement
  }, [id, open])

  const dragTitle = useMemo(() => {
    return <ModalDrag id={id} title={title} open={open} modalDom={wrap} />
  }, [id, title, open, wrap])

  useEffect(() => {
    if (!open) {
      if (!wrap) {
        return
      }
      //   const dom = wrap.querySelector('.ant-modal-body')
      //   dom?.scrollTo(0, 0)
      setTimeout(() => {
        wrap.style.transform = 'unset'
      }, 1000)
    }
  }, [open, wrap])
  return (
    <AntdModal
      open={open}
      title={dragTitle}
      forceRender
      maskClosable={false}
      {...rest}
      bodyStyle={{
        padding: '20px 0 0',
        ...rest.bodyStyle,
      }}
      wrapClassName={cx(rest.wrapClassName, 'gd-modal', `modal-${id}`)}
    />
  )
}
export default Modal
