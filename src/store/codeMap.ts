/*
 * @Author: liuyue
 * @Date: 2024-09-18 13:08:06
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-19 09:08:22
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { CommonApi } from '@api'
import { UserApi } from '@api'

type UserState = {
  codeMap: any
  setCodeMap: (payload: UserApi.ResUserInfo) => void
  getCodeMap: () => Promise<UserApi.ResUserInfo>
}

export const useCodeMapStore = create<UserState>()(
  devtools(
    immer((set, get) => ({
      codeMap: null,
      setCodeMap: (payload) => {
        set({ codeMap: payload })
      },
      getCodeMap: async () => {
        const res: any = await CommonApi.getCodeMapping()
        if (res.data) {
          get().setCodeMap(res.data)
        }
        return res.data
      },
    })),
  ),
)
