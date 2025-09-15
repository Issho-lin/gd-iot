import icon1 from '@/assets/img/home/icon1.png'
import icon2 from '@/assets/img/home/icon2.png'
import icon3 from '@/assets/img/home/icon3.png'
import icon4 from '@/assets/img/home/icon4.png'

import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'home'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'home',
  })
}

const barColor = {
  type: 'linear',
  x: 0,
  y: 0,
  x2: 1,
  y2: 1,
  colorStops: [
    { offset: 0, color: '#B8E9F8' },
    { offset: 1, color: '#3984F9' },
  ],
  global: false, // 缺省为 false
}

export function useStatistics(statisticsData: any) {
  return [
    {
      label: t('$设备总量（个）$'),
      value: statisticsData?.deviceTotal || 0,
      icon: icon1,
    },
    {
      label: t('$在线设备总量（个）$'),
      value: statisticsData?.onlineDeviceTotal || 0,
      icon: icon2,
    },
    {
      label: t('$设备在线率$'),
      value: statisticsData?.onlineRate ? (statisticsData?.onlineRate * 100)?.toFixed(2) : 0,
      icon: icon3,
      unit: '%',
    },
    {
      label: t('$告警设备总量（个）$'),
      value: statisticsData?.alarmDeviceTotal || 0,
      icon: icon4,
    },
  ]
}

export function useChart(chartData: any) {
  return [
    {
      key: 'device',
      title: t('$设备接入情况$'),
      type: 'pie',
      seriesData: {
        name: t('$设备接入情况$'),
        data: chartData?.deviceData,
      },
      chartInfo: {
        legend: true,
      },
    },
    {
      key: 'deviceCreated',
      title: t('$新增设备趋势$'),
      type: 'bar',
      seriesData: [
        {
          name: t('$设备趋势$'),
          color: barColor,
          barWidth: 12,
          total: 0,
          data: chartData?.deviceCreatedData?.data || [],
          borderRadius: [0, 0, 0, 0],
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.deviceCreatedData?.xAxis || [],
        legend: false,
      },
      xAxis: [],
      data: [],
    },
    {
      key: 'deviceOnline',
      title: t('$实时在线$'),
      type: 'bar',
      seriesData: [
        {
          name: t('$实时在线$'),
          color: '#579CF9',
          barWidth: 6,
          total: 0,
          data: chartData?.deviceOnlineData?.data || [],
        },
      ],
      chartInfo: {
        yAxisUnit: '%',
        xAxis: chartData?.deviceOnlineData?.xAxis || [],
        legend: false,
      },
      xAxis: [],
      data: [],
    },
    {
      key: 'deviceOperations',
      title: t('$7日运营情况$'),
      type: 'bar',
      seriesData: [
        {
          name: t('$设备在线率$'),
          color: '#4A92F9',
          barWidth: 6,
          total: 0,
          data: chartData?.deviceOperationsData?.data || [],
        },
        {
          name: t('$设备告警率$'),
          color: '#3CBFD5',
          barWidth: 6,
          total: 0,
          data: chartData?.deviceOperationsData?.data2 || [],
        },
      ],
      chartInfo: {
        yAxisUnit: '%',
        xAxis: chartData?.deviceOperationsData?.xAxis || [],
        legend: false,
      },
      xAxis: [],
      data: [],
    },
    {
      key: 'deviceAlarm',
      title: t('$新增告警趋势$'),
      type: 'line',
      seriesData: [
        {
          name: t('$告警趋势$'),
          color: '#7DAAFD',
          total: 0,
          data: chartData?.deviceAlarm?.data || [],
          smooth: false,
          areaColor: '#DFEAFF',
          showSymbol: true,
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.deviceAlarm?.xAxis || [],
        legend: false,
        boundaryGap: true,
      },
      xAxis: [],
      data: [],
    },
    {
      key: 'ruleExecutem',
      title: t('$新增场景联动趋势$'),
      type: 'line',
      seriesData: [
        {
          name: t('$场景联动趋势$'),
          color: '#579CF9',
          total: 0,
          data: chartData?.ruleExecutem?.data || [],
          smooth: true,
          areaColor: null,
          showSymbol: false,
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.ruleExecutem?.xAxis || [],
        legend: false,
        boundaryGap: true,
      },
      xAxis: [],
      data: [],
    },
  ]
}
