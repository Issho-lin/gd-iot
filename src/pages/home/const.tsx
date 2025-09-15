import icon1 from '@/assets/img/home/icon1.png'
import icon2 from '@/assets/img/home/icon2.png'
import icon3 from '@/assets/img/home/icon3.png'
// import icon4 from '@/assets/img/home/icon4.png'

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
      label: '设备总量',
      value: statisticsData?.deviceTotal || 0,
      icon: icon1,
    },
    {
      label: '在线设备总数',
      value: statisticsData?.onlineDeviceTotal || 0,
      icon: icon2,
    },
    {
      label: '产品总数',
      value: statisticsData?.thingsTotal || 0,
      icon: icon3,
    },
    // {
    //   label: '场景规则总数',
    //   value: statisticsData?.ruleTotal || 0,
    //   icon: icon4,
    // },
  ]
}

export function useChart(chartData: any) {
  return [
    {
      key: 'transmission',
      title: '每小时传输数据量',
      type: 'bar',
      seriesData: [
        {
          name: '传输消息',
          color: '#C6A6FF',
          barWidth: 6,
          total: 0,
          data: chartData?.transmissionData?.hour?.data || [],
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.transmissionData?.hour?.xAxis || [],
        legend: true,
      },
      detailInfo: {
        key: 'transmission',
        title: '数据传输量',
        type: 'bar',
        chartInfo: [
          {
            title: '每天传输数据量',
            subtitle: '当月',
            seriesData: [
              {
                name: '传输消息',
                color: '#C6A6FF',
                barWidth: 6,
                total: 0,
                data: chartData?.transmissionData?.day?.data || [],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.transmissionData?.day?.xAxis || [],
              legend: true,
            },
          },
          {
            title: '每月传输数据量',
            subtitle: '当年',
            seriesData: [
              {
                name: '传输消息',
                color: '#C6A6FF',
                barWidth: 6,
                total: 0,
                data: chartData?.transmissionData?.month?.data || [],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.transmissionData?.month?.xAxis || [],
              legend: true,
            },
          },
        ],
      },
    },
    {
      key: 'ruleActivity',
      title: '每小时场景联动规则活动数',
      type: 'bar',
      seriesData: [
        {
          name: '规则引擎执行',
          color: barColor,
          barWidth: 12,
          total: 0,
          data: chartData?.ruleActivityData?.hour?.data || [],
          borderRadius: [0, 0, 0, 0],
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.ruleActivityData?.hour?.xAxis || [],
        legend: true,
      },
      xAxis: [],
      data: [],
      detailInfo: {
        key: 'ruleActivity',
        title: '场景联动规则活动数',
        type: 'bar',
        chartInfo: [
          {
            title: '每天场景联动规则活动数',
            subtitle: '当月',
            seriesData: [
              {
                name: '规则引擎执行',
                color: barColor,
                barWidth: 12,
                total: 0,
                data: chartData?.ruleActivityData?.day?.data || [],
                borderRadius: [0, 0, 0, 0],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.ruleActivityData?.day?.xAxis || [],
              legend: true,
            },
          },
          {
            title: '每月场景联动规则活动数',
            subtitle: '当年',
            seriesData: [
              {
                name: '规则引擎执行',
                color: barColor,
                barWidth: 12,
                total: 0,
                data: chartData?.ruleActivityData?.month?.data || [],
                borderRadius: [0, 0, 0, 0],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.ruleActivityData?.month?.xAxis || [],
              legend: true,
            },
          },
        ],
      },
    },
    {
      key: '3',
      title: '每小时的云端运行日志数',
      type: 'line',
      seriesData: [
        {
          name: '云端运行日志数',
          color: '#7DAAFD',
          total: 0,
          data: [
            0, 2, 3, 4, 5, 5, 6, 6, 8, 9, 11, 12, 13, 13, 14, 15, 16, 17, 18, 23, 25, 26, 28, 30,
          ],
          smooth: false,
          areaColor: '#DFEAFF',
          showSymbol: true,
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        //xAxis0到23
        xAxis: [
          0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
        ],
        legend: true,
      },
      xAxis: [],
      data: [],
      detailInfo: {
        key: '3',
        title: '云端运行日志数',
        type: 'line',
        chartInfo: [
          {
            title: '每天的云端运行日志数',
            subtitle: '当月',
            seriesData: [
              {
                name: '云端运行日志数',
                color: '#7DAAFD',
                total: 0,
                data: [
                  0, 1, 3, 4, 4, 5, 6, 6, 9, 9, 11, 11, 12, 12, 13, 16, 16, 17, 19, 19, 21, 22, 22,
                  23, 25, 26, 27, 28, 28, 29, 30,
                ],
                smooth: false,
                areaColor: '#DFEAFF',
                showSymbol: true,
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              //xAxis0到30
              xAxis: [
                0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
                23, 24, 25, 26, 27, 28, 29, 30,
              ],
              legend: true,
            },
          },
          {
            title: '每月的云端运行日志数',
            subtitle: '当年',
            seriesData: [
              {
                name: '云端运行日志数',
                color: '#7DAAFD',
                total: 0,
                data: [0, 2, 3, 4, 5, 6, 7, 8, 8, 9, 11, 11, 13],
                smooth: false,
                areaColor: '#DFEAFF',
                showSymbol: true,
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
              legend: true,
            },
          },
        ],
      },
    },
    {
      key: 'storage',
      title: '每小时存储的设备数据量',
      type: 'bar',
      seriesData: [
        {
          name: '存储数据点数(M)',
          color: '#7DAAFD',
          barWidth: 12,
          total: 0,
          data: chartData?.storageData?.hour?.data || [],
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.storageData?.hour?.xAxis || [],
        legend: true,
      },
      xAxis: [],
      data: [],
      detailInfo: {
        key: 'storage',
        title: '设备数据量存储数',
        type: 'bar',
        chartInfo: [
          {
            title: '每天存储的设备数据量',
            subtitle: '当月',
            seriesData: [
              {
                name: '存储数据点数(M)',
                color: '#7DAAFD',
                barWidth: 12,
                total: 0,
                data: chartData?.storageData?.day?.data || [],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.storageData?.day?.xAxis || [],
              legend: true,
            },
          },
          {
            title: '每月存储的设备数据量',
            subtitle: '当年',
            seriesData: [
              {
                name: '存储数据点数(M)',
                color: '#7DAAFD',
                barWidth: 12,
                total: 0,
                data: chartData?.storageData?.month?.data || [],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.storageData?.month?.xAxis || [],
              legend: true,
            },
          },
        ],
      },
    },
    {
      key: 'alarm',
      title: '每小时产生的告警数',
      type: 'bar',
      seriesData: [
        {
          name: '创建警报数',
          color: '#B8D5FD',
          barWidth: 12,
          total: 0,
          data: chartData?.alarmData?.hour?.data || [],
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.alarmData?.hour?.xAxis || [],
        legend: true,
      },
      xAxis: [],
      data: [],
      detailInfo: {
        key: 'alarm',
        title: '告警数',
        type: 'bar',
        chartInfo: [
          {
            title: '每天产生的告警数',
            subtitle: '当月',
            seriesData: [
              {
                name: '创建警报数',
                color: '#B8D5FD',
                barWidth: 12,
                total: 0,
                data: chartData?.alarmData?.day?.data || [],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.alarmData?.day?.xAxis || [],
              legend: true,
            },
          },
          {
            title: '每月产生的告警数',
            subtitle: '当年',
            seriesData: [
              {
                name: '创建警报数',
                color: '#B8D5FD',
                barWidth: 12,
                total: 0,
                data: chartData?.alarmData?.month?.data || [],
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.alarmData?.month?.xAxis || [],
              legend: true,
            },
          },
        ],
      },
    },
    {
      key: 'serverMessage',
      title: '每小时推送业务消息数',
      type: 'line',
      seriesData: [
        {
          name: '推送消息数',
          color: '#F78363',
          total: 0,
          data: chartData?.serverMessageData?.hour?.data || [],
          smooth: true,
          areaColor: null,
          showSymbol: false,
        },
      ],
      chartInfo: {
        yAxisUnit: '',
        xAxis: chartData?.serverMessageData?.hour?.xAxis || [],
        legend: true,
      },
      xAxis: [],
      data: [],
      detailInfo: {
        key: 'serverMessage',
        title: '推送业务消息数',
        type: 'line',
        chartInfo: [
          {
            title: '每天推送业务消息数',
            subtitle: '当月',
            seriesData: [
              {
                name: '推送消息数',
                color: '#F78363',
                total: 0,
                data: chartData?.serverMessageData?.day?.data || [],
                smooth: true,
                areaColor: null,
                showSymbol: false,
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.serverMessageData?.day?.xAxis || [],
              legend: true,
            },
          },
          {
            title: '每月推送业务消息数',
            subtitle: '当年',
            seriesData: [
              {
                name: '推送消息数',
                color: '#F78363',
                total: 0,
                data: chartData?.serverMessageData?.month?.data || [],
                smooth: true,
                areaColor: null,
                showSymbol: false,
              },
            ],
            chartInfo: {
              yAxisUnit: '',
              xAxis: chartData?.serverMessageData?.month?.xAxis || [],
              legend: true,
            },
          },
        ],
      },
    },
  ]
}
