/*
 * @Author: linqibin
 * @Date: 2023-05-08 14:54:03
 * @LastEditors: linqibin
 * @LastEditTime: 2023-08-10 17:55:45
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useMemo, useState } from 'react'
import { useWidgetStore } from '@store/widget'
import { useUserStore } from '@store/user'
import { TableAction, TableFilter } from '@/components'
import type { Widgets } from '@/constans/widgets'
import { WidgetsOpt } from '@/constans/widgets'
import { arrUnique } from '@/utils/array'
import { useTranslation } from 'react-i18next'

export function useTableActions(actions: string[], admin?: boolean) {
  const userType = useUserStore((state) => state.userType)
  const widgets = useWidgetStore((state) => state.widgets)

  const data = useMemo(() => {
    if (+userType === 0 || admin) {
      return WidgetsOpt.filter((item) => {
        return actions.includes(item.value as string)
      }).map((item) => ({
        resId: item.value,
        resCode: item.value,
        resName: item.label,
      }))
    }
    const arr = widgets
      ?.map((item) => {
        const sort = WidgetsOpt.findIndex((b) => b.value === item.resCode)
        return {
          ...item,
          sort,
        }
      })
      ?.filter((item) => {
        return actions.includes(item.resCode)
      })
      .sort((a, b) => a.sort - b.sort)
    return arrUnique(arr, 'resCode')
  }, [userType, admin, widgets, actions])

  return [data]
}

type FilterProps = {
  columns: any[]
}

export function useFilters({ columns }: FilterProps) {
  const [visible, setVisible] = useState<Record<any, boolean>>({})
  const { t } = useTranslation('hooks')

  const _columns = useMemo(() => {
    return columns.map((item) => {
      if (item.filters) {
        return {
          ...item,
          filterDropdown: (
            <TableFilter
              filters={[
                {
                  value: -1,
                  label: t('$全部$'),
                },
                ...item.filters,
              ]}
              value={item.filterVal}
              onConfirm={(opt: Options) => {
                setVisible((pre) => ({
                  ...pre,
                  [item.key]: false,
                }))
                item.onFilter?.(opt)
              }}
            />
          ),
          filterDropdownOpen: visible[item.key],
          // filterIcon: <Icon name="filter" color="#231815" size={16} />,
          onFilterDropdownOpenChange: (v: boolean) => {
            setVisible((pre) => ({
              ...pre,
              [item.key]: v,
            }))
          },
        }
      }
      return item
    })
  }, [columns, visible])

  return [_columns]
}

interface ColumnConfig {
  columns: any[]
  actions: `${Widgets}`[]
  onClick?: (actionType: string, record: any) => void
  width?: number | string
  disabled?: (actionType: string, record: any) => boolean
  ellipsis?: boolean
  admin?: boolean
  fixed?: string
  deleteTip?: (record: any) => string
  render?: Record<string, (record: any) => React.ReactElement | null>
}

export default function useColumn({
  columns,
  actions,
  onClick,
  width = 'auto',
  disabled,
  ellipsis,
  admin,
  fixed,
  deleteTip,
  render,
}: ColumnConfig) {
  const { t } = useTranslation('hooks')

  const [data] = useTableActions(actions, admin)

  const [newColumns] = useFilters({ columns })

  const _columns = useMemo(() => {
    if (!data?.length) {
      return newColumns
    }
    return [
      ...newColumns,
      {
        key: 'action',
        title: t('$操作$'),
        width,
        fixed,
        render: (_text: string, record: any) => {
          return (
            <TableAction
              data={data}
              record={record}
              onClick={onClick}
              ellipsis={ellipsis}
              disabled={(type) => {
                return !!disabled?.(type, record)
              }}
              deleteTip={deleteTip}
              render={render}
            />
          )
        },
      },
    ]
  }, [data, newColumns, width, fixed, onClick, ellipsis, deleteTip, render, disabled])

  return [_columns, data]
}
