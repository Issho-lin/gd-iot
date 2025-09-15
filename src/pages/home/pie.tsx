/*
 * @Author: liuyue
 * @Date: 2023-09-04 14:27:57
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-10 16:55:51
 * @Description:
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import { useMemo } from 'react'
import { genHtml } from '@/components/charts/basicTooltip'
import { Pie } from '@/components/charts'
import styles from './index.module.less'
import { useTranslation } from 'react-i18next'

const _PieChart: React.FC<{ seriesData: any }> = ({ seriesData }) => {
  const { t } = useTranslation('home')
  const { i18n } = useTranslation()

  const pieTotal = useMemo(() => {
    let num = 0
    seriesData?.data?.map((item: any) => {
      num += item.value
    })
    return num
  }, [seriesData?.data])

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
                  ? '0.00%'
                  : seriesData?.data?.filter((item: any) => item.name === name)?.[0]?.value +
                    t('$个$'),
              pointColor: color,
            },
          ]

          return genHtml({ items })
        },
      },
      legend: {
        right: '0%',
        top: 'center',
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
            },
            p: {
              fontSize: 12,
              align: 'right',
              fontWeight: 600,
            },
          },
        },
        formatter: (name: any) => {
          const value =
            pieTotal === 0
              ? '0.00'
              : seriesData?.data?.filter((item: any) => item.name === name)?.[0]?.value
          return `{n|${name}}` + `{p|(${value})}` + t('$个$')
        },
      },
      color: [
        '#579CF9',
        '#3CBFD5',
        '#8B81F7',
        '#F16A6A',
        '#76E0A4',
        '#4283F1',
        '#25B8EF',
        '#F9921F',
        '#F46143',
        '#BDE472',
      ],
      series: [
        {
          name: seriesData?.name,
          type: 'pie',
          radius: ['40%', '56%'],
          center: ['20%', '50%'],
          label: {
            show: true,
            position: 'center',
            formatter:
              i18n.language === 'zh_CN'
                ? `{per|${pieTotal}}\n{b|设备总量（个）}} `
                : `{per|${pieTotal}}\n{b|Total Number of}\n{b|Devices (Units)} `,
            rich: {
              per: {
                fontSize: 24,
                color: '#3C3C3C',
                fontWeight: 600,
                lineHeight: 33,
              },
              b: {
                fontSize: 11,
                color: '#3C3C3C',
                fontWeight: 400,
                width: 8,
                display: 'inline-block',
              },
            },
          },
          labelLine: {
            show: false,
          },
          data: seriesData?.data,
        },
      ],
    }
  }, [pieTotal, seriesData?.data, seriesData?.name])

  return (
    <div className={styles.pieChart}>
      <Pie option={pieOption} height="100%" width="100%" />
    </div>
  )
}
export default _PieChart
