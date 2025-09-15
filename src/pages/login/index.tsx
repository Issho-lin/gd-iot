/*
 * @Author: linqibin
 * @Date: 2023-05-04 17:42:13
 * @LastEditors: linqibin
 * @LastEditTime: 2025-08-15 11:22:13
 * @Description: 登录
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { BasicApi, LicenseApi, LoginApi } from '@api'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button, Checkbox, Form, Input, message } from 'antd'
import md5 from 'md5'
import Cookies from 'js-cookie'
import { CryptoAES } from '@/utils/crypto'
import { useNavigate } from 'react-router-dom'
import styles from './index.module.less'
import { Icon } from '@components'
import { useState, useEffect, useCallback } from 'react'
import Cache from '@/utils/cache'
import { useUserStore } from '@store/user'
import { useTranslation } from 'react-i18next'
import { useCodeMapStore } from '@store/codeMap'
import { useSystemStore } from '@store/system'
import License from './license'
const Login: React.FC = () => {
  const { t } = useTranslation('login')
  const { i18n } = useTranslation()
  const navigate = useNavigate()
  const getCodeMap = useCodeMapStore((state) => state.getCodeMap)

  //获取状态码映射
  useQuery(['codeMapInfo'], async () => {
    return await getCodeMap()
  })
  const [systemInfo, getSystemInfo] = useSystemStore((state) => [
    state.systemInfo,
    state.getSystemInfo,
  ])
  useQuery(['systemInfo'], async () => {
    return await getSystemInfo()
  })

  //lincense校验
  const [needLicense, setNeedLicense] = useState(false)
  const [remainDays, setRemainDays] = useState(0)
  const validLincense = useCallback(async () => {
    const res: any = await LicenseApi.validLincense()
    if (res?.code !== 200) {
      return
    }
    setNeedLicense(!res?.data?.valid)
    setRemainDays(res?.data?.remainDays)
  }, [])
  useEffect(() => {
    if (systemInfo?.nodeType === 'EDGE') {
      validLincense()
    }
  }, [systemInfo?.nodeType, validLincense])
  const onLicenseFinish = useCallback(() => {
    validLincense()
  }, [validLincense])
  const [form] = Form.useForm()
  const [isRemember, setIsRemember] = useState(() => {
    return !!Cache.get('pass')
  })
  const [setUserId, setUserType, setIsFirstLicense] = useUserStore((state) => [
    state.setUserId,
    state.setUserType,
    state.setIsFirstLicense,
  ])

  // 登录
  const { mutate, isLoading } = useMutation(['login'], async (params: LoginApi.ReqLogin) => {
    const res = await LoginApi.login({
      username: params.username,
      access: md5(params.access).toUpperCase(),
    })
    const { accessToken, expiresIn, userId, userType, lastTime, initPwdStatus } = res
    if (accessToken) {
      Cookies.set('access_token', CryptoAES.encrypt(accessToken), {
        expires: expiresIn,
      })
      if (isRemember) {
        Cache.set('pass', {
          username: params?.username,
          access: CryptoAES.encrypt(params?.access || ''),
        })
      }
      const systemRes: any = await BasicApi.getSystemInfo()
      const environment = systemRes?.data?.environment
      if (environment && ['uat', 'k8s-test', 'show']?.includes(environment)) {
        //演示环境 直接跳转到引导页
        navigate('/guide')
      } else {
        //其他环境只有第一次进来引导页
        if (!lastTime) {
          navigate('/guide')
        } else {
          navigate('/home')
        }
      }
      setUserId(userId)
      setUserType(userType)
      setIsFirstLicense(!!initPwdStatus)
      if (!needLicense && remainDays <= 30 && systemInfo?.nodeType === 'EDGE') {
        setTimeout(() => {
          message.info(t('$您得lincense有效期还剩$') + remainDays + t('$天，请及时续期。$'))
        }, 1000)
      }
    }
    return res
  })

  // 清除缓存
  useEffect(() => {
    Cache.clear()
    Cookies.remove('access_token')
  }, [])
  useEffect(() => {
    const pass = Cache.get('pass')
    if (pass) {
      form.setFieldsValue({
        username: pass.username,
        access: CryptoAES.decrypt(pass?.access),
      })
    }
  }, [form])
  useEffect(() => {
    if (!isRemember) {
      Cache.remove('pass')
    }
  }, [isRemember])
  const onChangeLanguage = () => {
    const language = i18n.language === 'zh_CN' ? 'en_US' : 'zh_CN'
    i18n.changeLanguage(language).then(() => {
      window.location.reload()
      Cache.set('language', language)
    })
  }
  return (
    <div className={styles.login}>
      <div className={styles.logo}>
        {/* <img src={systemInfo?.systemLogo || ''} className={styles.img} alt="logo Image" /> */}
        <span>{systemInfo?.systemName || ''}</span>
      </div>

      <div className={styles.language}>
        {i18n.language === 'zh_CN' && (
          <Icon name="english" size={24} onClick={onChangeLanguage} className={styles.icon} />
        )}

        {i18n.language === 'en_US' && (
          <Icon name="chinese" size={24} onClick={onChangeLanguage} className={styles.icon} />
        )}
      </div>

      <div className={styles['login-box']}>
        <div className={styles['login-box-left']} />
        <div className={styles['login-box-right']}>
          {!needLicense && (
            <div className={styles.main}>
              <div className={styles.title}>
                {t('$你好，$')}
                <br />
                {t('$欢迎登录$')}
              </div>
              <div className={styles.subtitle}>{t('$请输入用户名和密码$')}</div>
              <Form
                form={form}
                onFinish={mutate}
                style={{
                  width: 310,
                }}
              >
                <Form.Item
                  name="username"
                  style={{
                    height: 47,
                    borderRadius: 4,
                  }}
                >
                  <Input
                    placeholder={t('$用户名$')}
                    prefix={<Icon name="phone" size={18} color="#CBCBCB" />}
                  />
                </Form.Item>
                <Form.Item
                  name="access"
                  style={{
                    height: 47,
                    borderRadius: 4,
                  }}
                >
                  <Input.Password
                    placeholder={t('$密码$')}
                    prefix={<Icon name="password1" size={18} color="#CBCBCB" />}
                  />
                </Form.Item>
                <div className={styles.remember}>
                  <Checkbox
                    onChange={({ target }) => setIsRemember(target.checked)}
                    checked={isRemember}
                  >
                    {t('$记住密码$')}
                  </Checkbox>
                </div>
                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={isLoading}>
                    {t('$登录$')}
                  </Button>
                </Form.Item>
              </Form>
            </div>
          )}
          {needLicense && <License visible={needLicense} onFinish={onLicenseFinish} />}
        </div>
      </div>
      <a
        className={styles.beian}
        href="https://beian.miit.gov.cn/"
        target="_blank"
        rel="noreferrer"
      >
        {t('$备案号：粤ICP备20012437号-1$')}
      </a>
    </div>
  )
}
export default Login
