/*
 * @Author: liuyue
 * @Date:2023-05-12 15:00:46
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-11 15:56:51
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useMemo } from 'react'
import { LineChart } from '@/components/charts'
import { Empty } from 'antd'

const _LineChart: React.FC<{ seriesData: any; chartInfo: any; isDetail?: boolean }> = ({
  seriesData,
  chartInfo,
  isDetail = false,
}) => {
  const Max = useCallback((v: any) => {
    return Math.ceil(Math.max(...v) / 4) * 4 >= 4 ? Math.ceil(Math.max(...v) / 4) * 4 : 4
  }, [])

  const Interval = useCallback((v: any) => {
    return Math.ceil(Math.max(...v) / 4) >= 1 ? Math.ceil(Math.max(...v) / 4) : 1
  }, [])

  const option = useMemo(() => {
    return {
      tooltip: {
        trigger: 'axis',
        textStyle: {
          align: 'left',
        },
      },
      grid: {
        left: '4%',
        right: '2%',
        top: chartInfo?.legend ? '28%' : '20%',
        bottom: '3%',
        containLabel: true,
      },
      legend: {
        x: isDetail ? 'right' : 'left',
        top: isDetail ? 0 : '6%',
        icon: 'circle',
        width: '10%',
        textStyle: {
          color: '#403E3E',
          fontSize: 12,
        },
        itemWidth: 6,
        itemHeight: 6,
        itemGap: 10,
        show: chartInfo?.legend,
      },
      xAxis: [
        {
          type: 'category',
          axisLabel: {
            fontSize: 12,
            color: '#8EA9D6',
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(103, 160, 255, 0.48)',
            },
          },
          axisTick: {
            show: false,
          },
          boundaryGap: chartInfo?.boundaryGap || false,
          data: chartInfo.xAxis,
        },
      ],
      yAxis: [
        {
          type: 'value',
          axisLabel: {
            show: true,
            color: '#8EA9D6',
            fontSize: 12,
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(103, 160, 255, 0.48)',
            },
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(103, 160, 255, 0.48)',
              type: 'dashed',
            },
          },
          splitNumber: 4,
          max: Max(seriesData?.[0]?.data || []),
          interval: Interval(seriesData?.[0]?.data || []),
        },
      ],
      series: seriesData?.map((item: any) => {
        return {
          name: item.name,
          type: 'line',
          data: item.data,
          color: item.color,
          areaStyle: item?.areaColor ? { color: item?.areaColor } : null,
          smooth: item.smooth,

          symbol: 'circle',
          showSymbol: item.showSymbol,
          showAllSymbol: true,
          symbolSize: 10,
          hoverAnimation: false,
          connectNulls: true,
          itemStyle: {
            normal: {
              // 拐点显示效果
              color: item.color,
              borderColor: '#ffffff',
              borderWidth: 2,
            },
          },
          lineStyle: {
            width: 2,
          },
          emphasis: {
            areaStyle: item?.areaColor ? { color: item?.areaColor } : null,
          },
        }
      }),
    }
  }, [
    Interval,
    Max,
    chartInfo?.boundaryGap,
    chartInfo?.legend,
    chartInfo.xAxis,
    isDetail,
    seriesData,
  ])

  return (
    <div style={{ width: '100%', height: '100%' }}>
      {chartInfo.xAxis?.length === 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
          }}
        >
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      )}
      {chartInfo.xAxis?.length !== 0 && (
        <LineChart
          option={option}
          width={isDetail ? '725px' : '100%'}
          height={isDetail ? '310px' : '100%'}
        />
      )}
    </div>
  )
}
export default _LineChart
