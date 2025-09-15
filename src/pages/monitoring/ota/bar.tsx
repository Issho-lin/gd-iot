/*
 * @Author: liuyue
 * @Date:2023-05-11 11:58:46
 * @LastEditors: liuyue
 * @LastEditTime: 2024-02-04 14:38:27
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useMemo } from 'react'
import { BarChart } from '@/components/charts'
import { Empty } from 'antd'
const barColor = {
  type: 'linear',
  x: 0,
  y: 0,
  x2: 1,
  y2: 1,
  colorStops: [
    { offset: 0, color: '#3984F9' },
    { offset: 1, color: '#B8E9F8' },
  ],
  global: false, // 缺省为 false
}
const _BarChart: React.FC<{ seriesData: any }> = ({ seriesData }) => {
  const Max = useCallback((v: any) => {
    return !!v
      ? Math.ceil(Math.max(...v) / 4) * 4 >= 4
        ? Math.ceil(Math.max(...v) / 4) * 4
        : 4
      : 4
  }, [])

  const Interval = useCallback((v: any) => {
    return !!v ? (Math.ceil(Math.max(...v) / 4) >= 1 ? Math.ceil(Math.max(...v) / 4) : 1) : 1
  }, [])

  const total = useMemo(() => {
    let num = 0
    seriesData?.data?.map((item: any) => {
      num += item
    })
    return num
  }, [seriesData])

  const option = useMemo(() => {
    return {
      tooltip: {
        trigger: 'axis',
        textStyle: {
          align: 'left',
        },
        valueFormatter: (value: number) => ((value / total) * 100).toFixed(2) + '%',
      },
      grid: {
        left: '4%',
        right: '14%',
        top: '20%',
        bottom: '14%',
        containLabel: true,
      },
      legend: {
        x: 'left',
        top: '6%',
        icon: 'circle',
        width: '10%',
        textStyle: {
          color: '#403E3E',
          fontSize: 12,
        },
        itemWidth: 6,
        itemHeight: 6,
        itemGap: 10,
        show: true,
      },
      xAxis: [
        {
          type: 'value',
          axisLabel: {
            show: false,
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
              color: '#EDEDED',
              type: 'solid',
            },
          },
          splitNumber: 4,
          max: Max(seriesData?.data),
          interval: Interval(seriesData?.data),
        },
      ],
      yAxis: [
        {
          type: 'category',
          axisLabel: {
            fontSize: 12,
            color: '#858689',
          },
          axisLine: {
            lineStyle: {
              color: '#EDEDED',
            },
          },
          axisTick: {
            show: false,
          },
          data: seriesData?.xAxis,
        },
      ],
      series: [
        {
          name: '',
          type: 'bar',
          barWidth: 14,
          data: seriesData?.data,
          itemStyle: {
            color: barColor,
            borderRadius: [0, 14, 14, 0],
          },
          label: {
            show: true,
            position: 'right',
            formatter: (params: { value: number }) =>
              ((params?.value / total) * 100).toFixed(2) + '%',
            backgroundColor: '#FFFFFF',
            borderColor: '#B5CDF3',
            borderWidth: 1,
            borderRadius: 4,
            padding: [3, 8],
            lineHeight: 18,
            color: '#282829',
            fontSize: 12,
            distance: 8,
          },
        },
      ],
    }
  }, [Interval, Max, seriesData?.data, seriesData?.xAxis, total])

  return (
    <div style={{ width: '100%', height: '100%' }}>
      {seriesData?.data?.length === 0 && (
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
      {seriesData?.data?.length !== 0 && (
        <BarChart option={option} width={'100%'} height={'100%'} />
      )}
    </div>
  )
}
export default _BarChart
