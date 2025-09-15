/*
 * @Author: linqibin
 * @Date: 2023-06-02 15:36:42
 * @LastEditors: linqibin
 * @LastEditTime: 2023-06-02 15:53:28
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { APILoader } from '@uiw/react-amap-api-loader'
import React from 'react'
/**
 * 使用高德地图的高阶组件，在地图渲染之前需要使用AMap对象的组件，需要使用此高阶组件包裹
 * @param WrappedComponent
 * @returns
 */
const withAMap = <P extends object>(WrappedComponent: React.FC<P>) => {
  return (props: P) => (
    <APILoader akey="701fcb491dc0156c3a81de2bc1c31895" plugins={['AMap.Geocoder']}>
      <WrappedComponent {...props} />
    </APILoader>
  )
}

export default withAMap
