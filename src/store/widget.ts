/*
 * @Author: linqibin
 * @Date: 2023-05-08 10:32:22
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-15 14:40:36
 * @Description: 权限控件store
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { CommonApi } from '@/api'

type WidgetState = {
  widgets: CommonApi.OperateType[]
  setWidgets: (payload: CommonApi.OperateType[]) => void
}

export const useWidgetStore = create<WidgetState>()(
  devtools(
    immer((set) => ({
      widgets: [],
      setWidgets: (payload) => {
        set({ widgets: payload })
      },
    })),
  ),
)
