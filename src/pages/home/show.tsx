/*
 * @Author: liuyue
 * @Date: 2023-07-11 18:30:26
 * @LastEditors: liuyue
 * @LastEditTime: 2024-04-24 16:48:35
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Select } from 'antd'
import styles from './index.module.less'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useChart, useStatistics } from './showConst'
import BarChart from './bar'
import LineChart from './line'
import PieChart from './pie'
import { useQuery } from '@tanstack/react-query'
import { HomeApi, LoginApi } from '@api'
import useProject from '@/hooks/useProject'
import UpdatePassword from '../login/password'
import { useUserStore } from '@store/user'
import { useTranslation } from 'react-i18next'
const ShowHome: React.FC = () => {
  const { t } = useTranslation('home')
  const [projectId, setProjectId] = useState<number>()
  const { data: projectList } = useProject(['projectList'])
  const projectCode = useMemo(() => {
    return projectList?.find((item) => item.value === projectId)?.extra
  }, [projectId, projectList])
  const { data: StatisticData } = useQuery(['StatisticOverview', projectCode], async () => {
    const res: any = await HomeApi.getStatisticalOverview({
      projectCode: projectCode,
    })
    return res.data || {}
  })
  const statisticsInfo = useStatistics(StatisticData || {})
  const handleData = useCallback((res: any, take?: number) => {
    return {
      xAxis:
        res?.data?.map((item: any) => {
          if (item.name) {
            return item.name.slice(5)
          }
          if (item.time || item.time === 0) {
            const time = item.time.toString()
            return `${time.padStart(2, '0')}:00`
          }
        }) || [],
      data:
        res?.data?.map((item: any) => (take ? (item?.value * take).toFixed(2) : item?.value)) || [],
      data2:
        res?.data?.map((item: any) => (take ? (item?.value2 * take).toFixed(2) : item?.value2)) ||
        [],
    }
  }, [])

  //查询设备分类统计报表
  const { data: deviceData } = useQuery(['deviceData', projectCode], async () => {
    const res: any = await HomeApi.getDeviceOverview({
      projectCode: projectCode,
    })
    return res?.data
  })

  //查询新增设备趋势
  const { data: deviceCreatedData } = useQuery(['deviceCreatedData', projectCode], async () => {
    const res: any = await HomeApi.getDeviceCreatedOverview({
      projectCode: projectCode,
    })
    return handleData(res)
  })

  //实时在线
  const { data: deviceOnlineData } = useQuery(['deviceOnlineData', projectCode], async () => {
    const res: any = await HomeApi.getDeviceOnlineRateOverview({
      projectCode: projectCode,
    })
    return handleData(res, 100)
  })

  //7日运营情况
  const { data: deviceOperationsData } = useQuery(
    ['deviceOperationsData', projectCode],
    async () => {
      const res: any = await HomeApi.getDeviceOperationsOverview({
        projectCode: projectCode,
      })
      return handleData(res, 100)
    },
  )

  //新增告警趋势
  const { data: deviceAlarm } = useQuery(['deviceAlarmData', projectCode], async () => {
    const res: any = await HomeApi.getDeviceAlarmOverview({
      projectCode: projectCode,
    })
    return handleData(res)
  })

  //查询规则执行趋势
  const { data: ruleExecutem } = useQuery(['ruleExecuteData', projectCode], async () => {
    const res: any = await HomeApi.getRuleExecuteOverview({
      projectCode: projectCode,
    })
    return handleData(res)
  })
  const chartInfo = useChart({
    deviceData,
    deviceCreatedData,
    deviceOnlineData,
    deviceOperationsData,
    deviceAlarm,
    ruleExecutem,
  })

  //初次登录修改密码
  const [visible, setVisible] = useState(false)
  const [isFirstLicense] = useUserStore((state) => [state.isFirstLicense])
  const success = useCallback(async () => {
    setVisible(false)
    const res = await LoginApi.logout()
    const { code } = res
    if (code === 200) {
      location.href = '/login'
    }
  }, [])
  useEffect(() => {
    if (isFirstLicense) {
      setVisible(true)
    }
  }, [isFirstLicense])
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
                <div className={styles.value}>
                  {item.value}
                  {item?.unit}
                </div>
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
                <div className={styles.title}>{item.title}</div>
              </div>
              <div className={styles.chart}>
                {item.type === 'bar' && (
                  <BarChart seriesData={item.seriesData} chartInfo={item.chartInfo} />
                )}
                {item.type === 'line' && (
                  <LineChart seriesData={item.seriesData} chartInfo={item.chartInfo} />
                )}
                {item.type === 'pie' && <PieChart seriesData={item.seriesData} />}
              </div>
            </div>
          )
        })}
      </div>

      <UpdatePassword visible={visible} success={success} />
    </div>
  )
}
export default ShowHome
