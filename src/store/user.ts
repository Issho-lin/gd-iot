/*
 * @Author: linqibin
 * @Date: 2023-05-08 11:02:49
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-18 16:11:03
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { CommonApi } from '@api'
import { UserApi } from '@api'
import { enableMapSet } from 'immer'

type UserState = {
  userType: number
  setUserType: (payload: number) => void
  userId: number
  setUserId: (payload: number) => void
  userInfo: UserApi.ResUserInfo | null
  setUserInfo: (payload: UserApi.ResUserInfo) => void
  getUserInfo: () => Promise<UserApi.ResUserInfo>
  updateRealName: (payload: string) => void
  updateHeadPhoto: (payload: string) => void
  isFirstLicense: boolean
  setIsFirstLicense: (payload: boolean) => void
}

enableMapSet()

export const useUserStore = create<UserState>()(
  devtools(
    persist(
      immer((set, get) => ({
        userType: 0,
        setUserType: (payload) => {
          set({ userType: payload })
        },
        userId: -1,
        setUserId: (payload) => {
          set({ userId: payload })
        },
        userInfo: null,
        setUserInfo: (payload) => {
          set({ userInfo: payload })
        },
        isFirstLicense: false,
        setIsFirstLicense: (payload) => {
          set({ isFirstLicense: payload })
        },
        getUserInfo: async () => {
          const res = await UserApi.getUserInfo()
          if (res.data) {
            get().setUserInfo(res.data)
          }
          return res.data
        },
        updateRealName: (payload) => {
          set((state) => ({
            userInfo: {
              ...state.userInfo,
              realName: payload,
            },
          }))
        },
        updateHeadPhoto: (payload) => {
          set((state) => ({
            userInfo: {
              ...state.userInfo,
              headPhoto: payload,
            },
          }))
        },
      })),
      {
        name: 'userType',
        // partialize: (state) => {
        //   return state.userType
        // },
      },
    ),
  ),
)

type MenuMap = Map<
  CommonApi.ResMenuType['resUrl'],
  {
    resName: CommonApi.ResMenuType['resName']
    resId: CommonApi.ResMenuType['resId']
  }
>

type UserResState = {
  defOrg: CommonApi.DefOrgType
  resMenu: CommonApi.ResMenuType[]
  resOrg: CommonApi.ResOrgType[]
  logoInfo: CommonApi.LogoInfoType
  setUserRes: (payload: CommonApi.ResUserResource) => void
  getUserRes: () => Promise<CommonApi.ResUserResource>
  menuMap: MenuMap
  reconcileMenu: (payload: CommonApi.ResMenuType[]) => void
}

export const useUserResStore = create<UserResState>()(
  devtools(
    immer((set, get) => ({
      defOrg: {},
      resMenu: [],
      resOrg: [],
      logoInfo: {},
      menuMap: new Map(),
      reconcileMenu: (payload: CommonApi.ResMenuType[]) => {
        payload.forEach((item) => {
          if (item.resUrl && !item.children) {
            set((state) => {
              state.menuMap.set(item.resUrl, {
                resId: item.resId,
                resName: item.resName,
                enName: item.enName,
              })
            })
          }
          if (Array.isArray(item.children) && item.children.length > 0) {
            get().reconcileMenu(item.children)
          }
        })
      },
      setUserRes: (payload) => {
        set({ ...payload })
        get().reconcileMenu(payload.resMenu)
      },
      getUserRes: async () => {
        const res = await CommonApi.getUserResource()
        if (res.data) {
          get().setUserRes(res.data)
        }
        return res.data
      },
    })),
  ),
)
