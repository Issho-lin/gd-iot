/*
 * @Author: linqibin
 * @Date: 2021-11-29 09:20:44
 * @LastEditors: linqibin
 * @LastEditTime: 2022-05-23 18:40:34
 * @Description: 饼图
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import ReactEChartsCore from 'echarts-for-react/lib/core'
import * as echarts from 'echarts/core'
import { PieChart, CustomChart } from 'echarts/charts'
import { TitleComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([PieChart, CustomChart, TitleComponent, CanvasRenderer])

const _PieChart: React.FC<{
  option: any
  height: string
  width?: string
  getInstance?: (instance: any) => void
}> = ({ option, height, width, getInstance }) => {
  return (
    <ReactEChartsCore
      echarts={echarts}
      option={option}
      notMerge={true}
      lazyUpdate={true}
      ref={(e) => getInstance?.(e?.getEchartsInstance())}
      style={{
        height,
        width,
      }}
    />
  )
}
export default _PieChart
