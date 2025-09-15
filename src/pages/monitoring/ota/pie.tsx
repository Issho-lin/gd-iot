/*
 * @Author: liuyue
 * @Date: 2023-09-04 14:27:57
 * @LastEditors: liuyue
 * @LastEditTime: 2024-02-04 15:04:48
 * @Description:
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import { useMemo } from 'react'
import { genHtml } from '@/components/charts/basicTooltip'
import { Pie } from '@/components/charts'
import styles from './detail.module.less'
import { Empty } from 'antd'
import { useTranslation } from 'react-i18next'
const _PieChart: React.FC<{ seriesData: any }> = ({ seriesData }) => {
  const { t } = useTranslation('monitoring')

  const pieTotal = useMemo(() => {
    let num = 0
    seriesData?.map((item: any) => {
      num += item.value
    })
    return num
  }, [seriesData])

  const pieOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'item',
        padding: 0,
        borderWidth: 0,
        formatter: (param: any) => {
          const { name, color } = param
          const items = [
            {
              label: name,
              value:
                pieTotal === 0
                  ? t('$0个$')
                  : seriesData?.filter((item: any) => item.name === name)?.[0]?.value + t('$个$'),
              pointColor: color,
            },
          ]

          return genHtml({ items })
        },
      },
      legend: {
        left: '64%',
        top: '45%',
        orient: 'vertical',
        icon: 'circle',
        itemHeight: 10,
        textStyle: {
          fontSize: 12,
          rich: {
            n: {
              fontSize: 12,
              align: 'left',
              padding: [0, 10, 0, 0],
              color: '#858689',
            },
            p: {
              fontSize: 12,
              align: 'right',
              fontWeight: 400,
              color: '#858689',
            },
          },
        },
        formatter: (name: any) => {
          const value =
            pieTotal === 0
              ? '0.00'
              : seriesData?.filter((item: any) => item.name === name)?.[0]?.value
          return (
            `{n|${name} ${value}${t('$个$')}}` + `{p|${((value / pieTotal) * 100).toFixed(2)}%}`
          )
        },
      },
      color: ['#579CF9', '#F9906B'],
      series: [
        {
          name: '升级成功率',
          type: 'pie',
          radius: ['40%', '56%'],
          center: ['40%', '45%'],
          label: {
            show: true,
            position: 'center',
            formatter: `{b|${t('$成功率$')}}\n{per|${(
              (seriesData?.filter((item: any) => item.name === t('$成功$'))?.[0]?.value /
                pieTotal) *
              100
            ).toFixed(2)}}%`,
            rich: {
              per: {
                fontSize: 26,
                color: '#000000',
                fontWeight: 600,
              },
              b: {
                fontSize: 14,
                color: '#858689',
                fontWeight: 400,
                lineHeight: 30,
              },
            },
          },
          labelLine: {
            show: false,
          },
          data: seriesData,
        },
      ],
    }
  }, [pieTotal, seriesData])

  return (
    <div className={styles.pieChart}>
      {seriesData?.length === 0 && (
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
      {seriesData?.length !== 0 && <Pie option={pieOption} height="100%" width="100%" />}
    </div>
  )
}
export default _PieChart
