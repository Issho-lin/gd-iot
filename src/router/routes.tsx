/*
 * @Author: linqibin
 * @Date: 2022-08-30 09:57:52
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-08 11:28:05
 * @Description:
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import React from 'react'
import config from '@routes'

const pages = import.meta.glob('../pages/**/**.tsx')
const layouts = import.meta.glob('../layouts/**.tsx')
const wrappers = import.meta.glob('../wrappers/**.tsx')

export const ReconcileWrapper = (wraps: any[], Node: any, index = 0) => {
  if (index === wraps.length) {
    return <Node />
  }
  // @ts-ignore
  const Comp = React.lazy(wrappers[`../wrappers/${wraps[index]}.tsx`])
  return <Comp>{ReconcileWrapper(wraps, Node, index + 1)}</Comp>
}

const reconcileRoutes: any = (routes: RouteConfig) => {
  return routes.map((route) => {
    const Component = route.component
      ? route.children
        ? // @ts-ignore
          React.lazy(layouts[`../layouts/${route.component}.tsx`])
        : // @ts-ignore
          React.lazy(pages[`../pages/${route.component}.tsx`])
      : // @ts-ignore
        React.lazy(layouts['../layouts/fragment.tsx'])
    return {
      ...route,
      component: route.wrappers ? ReconcileWrapper(route.wrappers, Component) : <Component />,
      children: route.children ? reconcileRoutes(route.children) : null,
    }
  })
}

export type RoutesType = {
  path: string
  component?: JSX.Element
  redirect?: string
  children?: RoutesType
}[]

export default reconcileRoutes(config) as RoutesType
