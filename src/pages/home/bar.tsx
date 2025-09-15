/*
 * @Author: liuyue
 * @Date:2023-05-11 11:58:46
 * @LastEditors: liuyue
 * @LastEditTime: 2023-09-12 17:13:07
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useMemo } from 'react'
import { BarChart } from '@/components/charts'
import { Empty } from 'antd'

const _BarChart: React.FC<{ seriesData: any; chartInfo: any; isDetail?: boolean }> = ({
  seriesData,
  chartInfo,
  isDetail = false,
}) => {
  const Max = useCallback((v: any, v1: any) => {
    const arr = [...v, ...v1]
    return Math.ceil(Math.max(...arr) / 4) * 4 >= 4 ? Math.ceil(Math.max(...arr) / 4) * 4 : 4
  }, [])

  const Interval = useCallback((v: any, v1: any) => {
    const arr = [...v, ...v1]
    return Math.ceil(Math.max(...arr) / 4) >= 1 ? Math.ceil(Math.max(...arr) / 4) : 1
  }, [])

  const isShow = useMemo(() => {
    return !chartInfo?.legend
  }, [chartInfo?.legend])

  const option = useMemo(() => {
    return {
      tooltip: {
        trigger: 'axis',
        textStyle: {
          align: 'left',
        },
        valueFormatter: (value: string | number) => value + chartInfo?.yAxisUnit,
      },
      grid: {
        left: '4%',
        right: '2%',
        top: !isShow ? '28%' : '20%',
        bottom: '3%',
        containLabel: true,
      },
      legend: {
        x: isDetail || seriesData.length > 1 || !chartInfo?.legend ? 'right' : 'left',
        top: isDetail || isShow ? 0 : '6%',
        icon: 'circle',
        width: '10%',
        textStyle: {
          color: '#403E3E',
          fontSize: 12,
        },
        itemWidth: 6,
        itemHeight: 6,
        itemGap: 10,
        show: seriesData.length > 1 || chartInfo?.legend,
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
            formatter: '{value}' + chartInfo?.yAxisUnit,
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
          max: Max(seriesData?.[0]?.data, seriesData?.[1]?.data || []),
          interval: Interval(seriesData?.[0]?.data, seriesData?.[1]?.data || []),
        },
      ],
      series: seriesData?.map((item: any) => {
        return {
          name: item.name,
          type: 'bar',
          barWidth: item.barWidth,
          data: item.data,
          itemStyle: {
            color: item.color,
            borderRadius: item?.borderRadius
              ? item?.borderRadius
              : [item.barWidth, item.barWidth, 0, 0],
          },
        }
      }),
    }
  }, [
    Interval,
    Max,
    chartInfo?.legend,
    chartInfo.xAxis,
    chartInfo?.yAxisUnit,
    isDetail,
    isShow,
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
        <BarChart
          option={option}
          width={isDetail ? '725px' : '100%'}
          height={isDetail ? '310px' : '100%'}
        />
      )}
    </div>
  )
}
export default _BarChart
