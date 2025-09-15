/*
 * @Author: liuyue
 * @Date: 2023-07-11 18:30:26
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-22 11:44:58
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Select } from 'antd'
import styles from './index.module.less'
import { useCallback, useMemo, useState } from 'react'
import { useChart, useStatistics } from './const'
import BarChart from './bar'
import LineChart from './line'
import Detail from './detail'
import { useQuery } from '@tanstack/react-query'
import { HomeApi } from '@api'
import useProject from '@/hooks/useProject'
import { useTranslation } from 'react-i18next'
const NormalHome: React.FC = () => {
  const { t } = useTranslation('home')
  const [projectId, setProjectId] = useState<number>()
  const { data: projectList } = useProject(['projectList'])
  const projectCode = useMemo(() => {
    return projectList?.find((item) => item.value === projectId)?.extra
  }, [projectId, projectList])
  const { data: StatisticData } = useQuery(['StatisticData', projectCode], async () => {
    const res: any = await HomeApi.getStatisticalSummary({
      projectCode: projectCode,
    })
    return res.data || {}
  })
  const statisticsInfo = useStatistics(StatisticData || {})
  const [visible, setVisible] = useState(false)
  const [detailKey, setDetailKey] = useState<any>(undefined)
  const handleData = useCallback((hourRes: any, take: number) => {
    return {
      hour: {
        xAxis: hourRes?.data?.map((item: any) => item.time) || [],
        data: hourRes?.data?.map((item: any) => (item.value / take).toFixed(6)) || [],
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
  }, [])

  //数据传输报表
  const { data: transmissionData } = useQuery(['transmissionData', projectCode], async () => {
    const hourRes: any = await HomeApi.getTransmissionStatistical({
      projectCode: projectCode,
      timeDimension: 'HOUR',
    })
    return handleData(hourRes, 1)
  })

  //告警数报表
  const { data: alarmData } = useQuery(['alarmData', projectCode], async () => {
    const hourRes: any = await HomeApi.getAlarmStatistical({
      projectCode: projectCode,
      timeDimension: 'HOUR',
    })
    return handleData(hourRes, 1)
  })

  //规则活跃数报表
  const { data: ruleActivityData } = useQuery(['ruleActivityData', projectCode], async () => {
    const hourRes: any = await HomeApi.getRuleActivityStatistical({
      projectCode: projectCode,
      timeDimension: 'HOUR',
    })
    return handleData(hourRes, 1)
  })

  //推送应用消息量报表
  const { data: serverMessageData } = useQuery(['serverMessageData', projectCode], async () => {
    const hourRes: any = await HomeApi.getServerMessageStatistical({
      projectCode: projectCode,
      timeDimension: 'HOUR',
    })
    return handleData(hourRes, 1)
  })

  //数据存储量报表
  const { data: storageData } = useQuery(['storageData', projectCode], async () => {
    const hourRes: any = await HomeApi.getStorageStatistica({
      projectCode: projectCode,
      timeDimension: 'HOUR',
    })
    return handleData(hourRes, 1024)
  })
  const chartInfo = useChart({
    transmissionData: transmissionData,
    alarmData: alarmData,
    ruleActivityData: ruleActivityData,
    serverMessageData: serverMessageData,
    storageData: storageData,
  })
  return (
    <div className={styles.home}>
      <div className={styles.filter}>
        <Select
          options={projectList}
          placeholder={t('$请选择项目$')}
          style={{
            width: 260,
          }}
          allowClear
          showSearch
          optionFilterProp="label"
          value={projectId}
          onChange={(v) => {
            console.log(v)
            setProjectId(v)
          }}
        />
      </div>
      <div className={styles.statistics}>
        {statisticsInfo.map((item) => {
          return (
            <div className={styles.item} key={item.label}>
              <img src={item.icon} alt="" className={styles.icon} />
              <div className={styles.right}>
                <div className={styles.label}>{item.label}</div>
                <div className={styles.value}>{item.value}</div>
              </div>
            </div>
          )
        })}
      </div>

      <div className={styles.chart}>
        {chartInfo.map((item) => {
          return (
            <div className={styles.item} key={item.key}>
              <div className={styles.top}>
                <div className={styles.title}>
                  {item.title}
                  <div className={styles.subtitle}>
                    <div className={styles.icon} />
                    {t('$当日$')}
                  </div>
                </div>
                <div
                  className={styles.detail}
                  onClick={() => {
                    setVisible(true)
                    setDetailKey(item.key)
                  }}
                >
                  {t('$查看详情$')}
                </div>
              </div>
              <div className={styles.chart}>
                {item.type === 'bar' && (
                  <BarChart seriesData={item.seriesData} chartInfo={item.chartInfo} />
                )}
                {item.type === 'line' && (
                  <LineChart seriesData={item.seriesData} chartInfo={item.chartInfo} />
                )}
              </div>
            </div>
          )
        })}
      </div>

      <Detail
        visible={visible}
        onClose={() => {
          setVisible(false)
          setDetailKey(undefined)
        }}
        detailKey={detailKey}
        projectCode={projectCode}
      />
    </div>
  )
}
export default NormalHome
