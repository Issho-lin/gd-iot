/*
 * @Author: liuyue
 * @Date:2023-05-12 16:20:46
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-22 11:01:54
 * @Description: 首页-详情
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Drawer } from 'antd'
import styles from './detail.module.less'
import BarChart from './bar'
import LineChart from './line'
import { useQuery } from '@tanstack/react-query'
import { HomeApi } from '@api'
import { useCallback, useMemo } from 'react'
import { useChart } from './const'

const Detail: React.FC<{
  onClose: () => void
  visible: boolean
  detailKey: any
  projectCode: any
}> = ({ onClose, visible, detailKey, projectCode }) => {
  const handleData = useCallback((dayRes: any, monthRes: any, take: number) => {
    return {
      hour: {
        xAxis: [],
        data: [],
      },
      day: {
        xAxis: dayRes?.data?.map((item: any) => item.time) || [],
        data: dayRes?.data?.map((item: any) => (item.value / take).toFixed(6)) || [],
      },
      month: {
        xAxis: monthRes?.data?.map((item: any) => item.time) || [],
        data: monthRes?.data?.map((item: any) => (item.value / take).toFixed(6)) || [],
      },
    }
  }, [])

  const isNull = {
    hour: {
      xAxis: [],
      data: [],
    },
    day: {
      xAxis: [],
      data: [],
    },
    month: {
      xAxis: [],
      data: [],
    },
  }

  //数据传输报表
  const { data: transmissionData } = useQuery(
    ['transmissionData', projectCode, detailKey, visible],
    async () => {
      if (!visible || detailKey !== 'transmission') {
        return isNull
      }

      const dayRes: any = await HomeApi.getTransmissionStatistical({
        projectCode: projectCode,
        timeDimension: 'DAY',
      })
      const monthRes: any = await HomeApi.getTransmissionStatistical({
        projectCode: projectCode,
        timeDimension: 'MONTH',
      })
      return handleData(dayRes, monthRes, 1)
    },
  )

  //告警数报表
  const { data: alarmData } = useQuery(['alarmData', projectCode, detailKey, visible], async () => {
    if (!visible || detailKey !== 'alarm') {
      return isNull
    }

    const dayRes: any = await HomeApi.getAlarmStatistical({
      projectCode: projectCode,
      timeDimension: 'DAY',
    })
    const monthRes: any = await HomeApi.getAlarmStatistical({
      projectCode: projectCode,
      timeDimension: 'MONTH',
    })
    return handleData(dayRes, monthRes, 1)
  })

  //规则活跃数报表
  const { data: ruleActivityData } = useQuery(
    ['ruleActivityData', projectCode, detailKey, visible],
    async () => {
      if (!visible || detailKey !== 'ruleActivity') {
        return isNull
      }

      const dayRes: any = await HomeApi.getRuleActivityStatistical({
        projectCode: projectCode,
        timeDimension: 'DAY',
      })
      const monthRes: any = await HomeApi.getRuleActivityStatistical({
        projectCode: projectCode,
        timeDimension: 'MONTH',
      })
      return handleData(dayRes, monthRes, 1)
    },
  )

  //推送应用消息量报表
  const { data: serverMessageData } = useQuery(
    ['serverMessageData', projectCode, detailKey, visible],
    async () => {
      if (!visible || detailKey !== 'serverMessage') {
        return isNull
      }
      const dayRes: any = await HomeApi.getServerMessageStatistical({
        projectCode: projectCode,
        timeDimension: 'DAY',
      })
      const monthRes: any = await HomeApi.getServerMessageStatistical({
        projectCode: projectCode,
        timeDimension: 'MONTH',
      })
      return handleData(dayRes, monthRes, 1)
    },
  )

  //数据存储量报表
  const { data: storageData } = useQuery(
    ['storageData', projectCode, detailKey, visible],
    async () => {
      if (!visible || detailKey !== 'storage') {
        return isNull
      }

      const dayRes: any = await HomeApi.getStorageStatistica({
        projectCode: projectCode,
        timeDimension: 'DAY',
      })
      const monthRes: any = await HomeApi.getStorageStatistica({
        projectCode: projectCode,
        timeDimension: 'MONTH',
      })
      return handleData(dayRes, monthRes, 1024)
    },
  )

  const chartInfo = useChart({
    transmissionData: transmissionData,
    alarmData: alarmData,
    ruleActivityData: ruleActivityData,
    serverMessageData: serverMessageData,
    storageData: storageData,
  })

  const detailInfo = useMemo(() => {
    return chartInfo.find((item: any) => item.key === detailKey)?.detailInfo
  }, [chartInfo, detailKey])

  return (
    <Drawer placement={'right'} width={830} onClose={onClose} open={visible}>
      <div className={styles.header}>{detailInfo?.title}</div>

      {detailInfo?.chartInfo?.map((item: any) => {
        return (
          <div className={styles.item} key={item.title}>
            <div className={styles.title}>
              {item.title}
              <div className={styles.subtitle}>
                <div className={styles.icon} />
                {item.subtitle}
              </div>
            </div>

            <div className={styles.chart} style={{ display: visible ? 'block' : 'none' }}>
              {detailInfo?.type === 'bar' && (
                <BarChart seriesData={item.seriesData} chartInfo={item.chartInfo} isDetail={true} />
              )}
              {detailInfo?.type === 'line' && (
                <LineChart
                  seriesData={item.seriesData}
                  chartInfo={item.chartInfo}
                  isDetail={true}
                />
              )}
            </div>
          </div>
        )
      })}
    </Drawer>
  )
}
export default Detail
