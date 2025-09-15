/*
 * @Author:  liuyue
 * @Date:2023-05-15 14:47:00
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-31 16:06:15
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export default [
  {
    path: '/develop',
    children: [
      {
        path: '/develop/device',
        component: 'develop/device/index',
      },
      {
        path: '/develop/adapter',
        component: 'develop/adapter/index',
      },
      {
        path: '/develop/chat',
        component: 'develop/chat/index',
      },
    ],
  },
]
