/*
 * @Author: linqibin
 * @Date: 2023-05-11 15:50:12
 * @LastEditors: linqibin
 * @LastEditTime: 2023-06-02 15:48:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import React, { useEffect, useImperativeHandle, useState } from 'react'
import { APILoader } from '@uiw/react-amap-api-loader'
import { Map } from '@uiw/react-amap-map'
import type { MapProps } from '@uiw/react-amap-map'

interface IP extends MapProps {
  markers?: any[]
  width?: number | string
  height?: number | string
  onMapClick?: (e: any) => void
  className?: string
}

const AMap: React.ForwardRefRenderFunction<any, IP> = (
  {
    markers,
    width = '100%',
    height = '100%',
    zoom = 5,
    mapStyle = 'amap://styles/normal',
    children,
    className,
    ...rest
  },
  ref,
) => {
  const [amap, setAmap] = useState<(MapProps & { map?: AMap.Map }) | null>(null)
  //   const amap = useRef<(MapProps & { map?: AMap.Map }) | null>(null)
  useImperativeHandle(
    ref,
    () => {
      return amap?.map
    },
    [amap],
  )

  useEffect(() => {
    return () => {
      console.log('map destroy...')
    }
  }, [])

  useEffect(() => {
    console.log(markers)
  }, [markers])

  return (
    <div className={className} style={{ width, height }}>
      {/* <APILoader akey="701fcb491dc0156c3a81de2bc1c31895" plugins={['AMap.Geocoder']}> */}
      <Map ref={setAmap} zoom={zoom} mapStyle={mapStyle} {...rest}>
        {children}
      </Map>
      {/* </APILoader> */}
    </div>
  )
}

export default React.forwardRef(AMap)
