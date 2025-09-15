/*
 * @Author: linqibin
 * @Date: 2023-05-04 17:01:13
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-04 17:25:11
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import './locales/i18n.ts'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/es/locale/zh_CN'
import enUS from 'antd/es/locale/en_US'
import Router from '@/router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import dayjs from 'dayjs'
import localeData from 'dayjs/plugin/localeData'
import weekday from 'dayjs/plugin/weekday'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import 'dayjs/locale/zh-cn'
import { Light, LightComponents } from './theme'
import { useTranslation } from 'react-i18next'

dayjs.locale('zh-cn')
dayjs.extend(localeData)
dayjs.extend(weekday)
dayjs.extend(customParseFormat)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
      cacheTime: 0,
    },
  },
})

function App() {
  const { i18n } = useTranslation()

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={i18n.language === 'zh_CN' ? zhCN : enUS}
        theme={{
          // algorithm: theme.darkAlgorithm,
          token: Light,
          components: LightComponents,
        }}
      >
        <Router />
      </ConfigProvider>
    </QueryClientProvider>
  )
}

export default App
