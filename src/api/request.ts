import axios from 'axios'
import { message } from 'antd'
import qs from 'qs'
import { getAuthorization } from '@/utils/tools'
import host from './host'
import type { AxiosRequestConfig, ResponseType } from 'axios'
import type { MessageType } from 'antd/es/message/interface'
import { useCodeMapStore } from '@store/codeMap'

import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'api'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'api',
  })
}

const language = i18n.language === 'zh_CN' ? 'zh' : 'en'

type IResponse<T> = {
  code: number
  data: T
  message: string
  apiId: string
}

type ToastType = {
  type: 'warning' | 'error' | 'success'
  content: string
  onClose?: () => void
  duration?: number
}

let msg: MessageType | null = null

const toast = ({ type, content, onClose, duration = 2 }: ToastType) => {
  if (!msg) {
    msg = message[type](content, duration, () => {
      msg = null
      onClose?.()
    })
  }
}

const Axios = axios.create({
  baseURL: host.env,
  withCredentials: false,
})

Axios.interceptors.request.use((config) => {
  if (!navigator.onLine) {
    toast({
      type: 'error',
      content: t('$网络已断开，请检查网络$'),
    })
  }
  const access = getAuthorization()
  if (access) {
    config.headers.Authorization = access.auth
  }
  return config
})

Axios.interceptors.response.use(
  (response) => {
    const { data: res, config } = response

    const codeMap = useCodeMapStore.getState().codeMap

    if (config?.responseType === 'blob') {
      // @ts-ignore
      const contentType = response.headers.get('content-type')
      console.log(contentType)
      if (!contentType?.startsWith('application/json')) {
        let fileName = ''
        // @ts-ignore
        const contentDisposition = response.headers.get('content-disposition')
        if (contentDisposition) {
          const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
          const matches = filenameRegex.exec(contentDisposition)
          if (matches !== null && matches[1]) {
            fileName = decodeURIComponent(matches[1].replace(/['"]/g, ''))
          }
        }
        // @ts-ignore
        const fileSize = response.headers.get('file-size')
        console.log(res)
        return {
          data: new Blob([res]),
          fileName,
          fileSize,
        }
      }
    }

    // token失效
    //ext 替换掉codeMap中 %s
    if (res.code === 5100 || res.code === 5106 || res.code === 5109 || res.code === 5108) {
      toast({
        type: 'warning',
        content: codeMap?.[res.code]?.[language]?.replace('%s', res.ext || '') || res.message,
        onClose: () => {
          location.href = '/login'
        },
      })
      return
    }
    // 异常
    if ((res.code || res.code === 0) && res.code !== 200 && res.ext !== 'Hide.Message') {
      console.log('-----')

      message.warning({
        type: 'warning',
        content: codeMap?.[res.code]?.[language]?.replace('%s', res.ext || '') || res.message,
      })
    }
    // 操作成功-post put del
    if (
      config.method?.toUpperCase() !== 'GET' &&
      !!config.headers.isHaveMessage &&
      res.code === 200 &&
      res.ext !== 'Hide.Message'
    ) {
      toast({
        type: 'success',
        content: codeMap?.[res.code]?.[language]?.replace('%s', res.ext || '') || res.message,
      })
    }

    // 操作成功-get
    if (
      config.method?.toUpperCase() === 'GET' &&
      !!config.headers.isHaveMessage &&
      res.code === 200 &&
      res.ext !== 'Hide.Message'
    ) {
      toast({
        type: 'success',
        content: codeMap?.[res.code]?.[language]?.replace('%s', res.ext || '') || res.message,
      })
    }
    if (typeof res.data === 'object' && res.data !== null && res.data.records !== undefined) {
      res.data.data = res.data.data ?? res.data.records ?? []
    }
    return res
  },
  (error) => {
    console.log(error)
    // 响应错误处理
    // toast({
    //   type: 'warning',
    //   content: t('$调用失败，稍后请重试$'),
    // })
    return Promise.reject(error)
  },
)

export let cancelRequest = (cancelMsg: string) => {
  // 取消请求
  console.log(cancelMsg)
}
async function request<T>(config: AxiosRequestConfig<any>) {
  const res: any = await Axios.request({
    ...config,
    cancelToken: new axios.CancelToken(function executor(c) {
      cancelRequest = c
    }),
  })
  return {
    ...res,
    apiId: config.url,
  } as Promise<IResponse<T>>
}

export function GET<T>(
  url: string,
  params?: Record<string, any>,
  responseType?: ResponseType,
  isHaveMessage?: string,
) {
  return request<T>({
    url,
    method: 'GET',
    params,
    responseType,
    headers: {
      Language: i18n.language,
      isHaveMessage: isHaveMessage === 'have-message',
    },
    paramsSerializer: (param) => qs.stringify(param, { allowDots: true, encode: true }),
  })
}

export function POST<T>(
  url: string,
  body?: Record<string, any>,
  responseType?: ResponseType,
  isHaveMessage?: string,
) {
  return request<T>({
    url,
    method: 'POST',
    data: JSON.stringify(body),
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
      Language: i18n.language,
      isHaveMessage: isHaveMessage !== 'not-message',
    },
    responseType,
  })
}

export function POSTENCODED<T>(url: string, body?: Record<string, any>, isHaveMessage?: string) {
  return request<T>({
    url,
    method: 'POST',
    data: qs.stringify(body),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Language: i18n.language,
      isHaveMessage: isHaveMessage !== 'not-message',
    },
  })
}

export function POSTFORM<T>(
  url: string,
  data?: Record<string, any>,
  responseType?: ResponseType,
  isHaveMessage?: string,
) {
  const formData = new FormData()
  if (data) {
    Object.keys(data).forEach((key) => {
      if (typeof data[key] === 'string') {
        data[key] = data[key].trim()
      }
      formData.append(key, data[key])
    })
  }
  return request<T>({
    url,
    method: 'POST',
    data: formData,
    headers: {
      Language: i18n.language,
      isHaveMessage: isHaveMessage !== 'not-message',
    },
    responseType,
  })
}

export function PUT<T>(
  url: string,
  data?: Record<string, any>,
  responseType?: ResponseType,
  isHaveMessage?: string,
) {
  return request<T>({
    url,
    method: 'PUT',
    data: JSON.stringify(data),
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
      Language: i18n.language,
      isHaveMessage: isHaveMessage !== 'not-message',
    },
    responseType,
  })
}

export function DELETE<T>(
  url: string,
  params?: Record<string, any>,
  data?: Record<string, any>,
  isHaveMessage?: string,
) {
  return request<T>({
    url,
    method: 'DELETE',
    headers: {
      Language: i18n.language,
      isHaveMessage: isHaveMessage !== 'not-message',
    },
    params,
    data,
  })
}
