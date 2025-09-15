/*
 * @Author: linqibin
 * @Date: 2023-05-08 09:05:30
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-15 15:54:57
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export default [
  {
    path: '/setting',
    children: [
      {
        path: '/setting/org',
        component: 'setting/org/index',
      },
      {
        path: '/setting/project',
        component: 'setting/project/index',
      },
      {
        path: '/setting/account',
        component: 'setting/account/index',
      },
      {
        path: '/setting/log',
        component: 'setting/log/index',
      },
      {
        path: '/setting/menu',
        component: 'setting/menu/index',
      },
      {
        path: '/setting/role',
        component: 'setting/role/index',
      },
      {
        path: '/setting/user',
        component: 'user/index',
      },
      {
        path: '/setting/projectByOrg',
        component: 'setting/projectByOrg/index',
      },
      {
        path: '/setting/appManage',
        component: 'setting/appManage/index',
      },
      {
        path: '/setting/InterfaceManage',
        component: 'setting/interface/index',
      },
    ],
  },
]
