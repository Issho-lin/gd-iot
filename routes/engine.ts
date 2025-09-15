/*
 * @Author: linqibin
 * @Date: 2023-05-15 18:07:47
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-10 17:01:02
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export default [
  {
    path: '/rule-engine',
    children: [
      {
        path: '/rule-engine/alarm',
        component: 'engine/alarm/index',
      },
      {
        path: '/rule-engine/scene',
        component: 'engine/scene/index',
      },
      {
        path: '/rule-engine/app',
        component: 'engine/app/index',
      },
      {
        path: '/rule-engine/cleansing',
        component: 'engine/cleansing/index',
      },
    ],
  },
]
