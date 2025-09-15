/*
 * @Author:  liuyue
 * @Date:2023-05-15 14:47:00
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-08 15:28:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export default [
  {
    path: '/monitoring',
    children: [
      {
        path: '/monitoring/alarm',
        component: 'monitoring/alarm/index',
      },
      {
        path: '/monitoring/log',
        component: 'monitoring/log/index',
      },
      {
        path: '/monitoring/debugging',
        component: 'monitoring/debugging/index',
      },
      {
        path: '/monitoring/ota',
        component: 'monitoring/ota/index',
      },
      {
        path: '/monitoring/chat',
        component: 'monitoring/chat/index',
      },
    ],
  },
]
