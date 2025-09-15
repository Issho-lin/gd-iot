/*
 * @Author:  liuyue
 * @Date:2023-05-15 14:47:00
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-06 10:20:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export default [
  {
    path: '/device',
    children: [
      {
        path: '/device/model',
        component: 'device/model/index',
      },
      {
        path: '/device/management',
        component: 'device/management/index',
      },
      {
        path: '/device/tag',
        component: 'device/tag/index',
      },
      {
        path: '/device/plugs',
        component: 'device/plugs/index',
      },
      {
        path: '/device/productType',
        component: 'device/productType/index',
      },
    ],
  },
]
