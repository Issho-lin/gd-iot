/*
 * @Author: linqibin
 * @Date: 2023-05-04 17:39:29
 * @LastEditors: liuyue
 * @LastEditTime: 2024-05-09 09:26:39
 * @LastEditors: liuyue
 * @LastEditTime: 2023-05-15 15:00:02
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import Setting from './setting'
import Engine from './engine'
import Device from './device'
import Monitoring from './monitoring'
import Develop from './develop'

export default [
  {
    path: '/login',
    component: 'login/index',
  },
  {
    path: '/guide',
    component: 'guide/index',
  },
  {
    path: '/markdown',
    component: 'markdown/index',
  },
  {
    path: '/review',
    component: 'review/index',
  },
  {
    path: '/',
    component: 'index',
    wrappers: ['auth'],
    children: [
      {
        path: '/home',
        component: 'home/index',
      },
      {
        path: '/document',
        component: 'document/index',
      },
      {
        path: '/user',
        component: 'user/index',
      },
      {
        path: '/',
        redirect: '/home',
      },
      {
        path: '/videoCenter',
        component: 'videoCenter/index',
      },
      {
        path: '/license',
        component: 'license/index',
      },
      ...Setting,
      ...Engine,
      ...Device,
      ...Monitoring,
      ...Develop,
    ],
  },
]
