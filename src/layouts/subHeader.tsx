/*
 * @Author:liuyue
 * @Date:  2023-05-10 16:46:54
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-07 17:09:27
 * @Description: 头部组件
 *
 * Copyright (c) 2022 by 研发中心/金地楼宇, All Rights Reserved.
 */
import { useUserStore } from '@store/user'
import styles from './subHeader.module.less'
import { Avatar, Drawer, Dropdown, message, Tooltip, Upload } from 'antd'
import { Icon } from '@components'
import { Link, useNavigate } from 'react-router-dom'
import { UserOutlined } from '@ant-design/icons'
import { LicenseApi, LoginApi, VersionApi } from '@api'
// import Logo from '@/assets/img/icon/icon-2.png'
import { useTranslation } from 'react-i18next'
import { useSystemStore } from '@store/system'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { fileToText } from '@/utils/file'
import AI_Icon from '@/assets/img/chat/ai2.png'
import AiChat from './aiChat'
import { Markdown } from '@components'
import { parseLatestVersion } from '@/utils/changelog'

const SubHeader: React.FC<{
  onChangeLanguage?: () => void
}> = ({ onChangeLanguage }) => {
  const { t } = useTranslation('layouts')
  const { i18n } = useTranslation()
  const [systemInfo] = useSystemStore((state) => [state.systemInfo])
  const logout = useCallback(async () => {
    const res = await LoginApi.logout()
    const { code } = res
    if (code === 200) {
      location.href = '/login'
    }
  }, [])
  const beforeUpload = useCallback(
    (file: any) => {
      console.log(file)
      const isLt500M = file.size < 1 * 1024 * 1024
      if (!isLt500M) {
        message.warning(t('$仅支持最大1M的文件上传$'))
        return false
      }

      //判断是否是json文件
      const name = file.name
      const isLic = name?.split('.')[name?.split('.')?.length - 1] === 'lic'
      if (!isLic) {
        message.warning(t('$请上传lic文件$'))
      }
      return isLic
    },
    [t],
  )
  // @ts-ignore
  const handleCustomRequest = useCallback(async ({ file }) => {
    const content = await fileToText(file)
    LicenseApi.importLincense({
      data: content,
    })
  }, [])

  const [visible, setVisible] = useState(false)
  const [changelog, setChangelog] = useState<string>()
  const [versionList, setVersionList] = useState<
    {
      serviceName: string
      gitUrl: string
      gitBranch: string
      gitCommitId: string
      gitCommitIdAbbr: string
      buildTime: string
      buildVersion: string
      commitTime: string
      postTime: string
    }[]
  >([])

  const showVersionInfo = useCallback(() => {
    setVisible(true)
    VersionApi.getVersionListApi().then((res) => {
      console.log(res.data.changelog)
      if (res.code === 200) {
        setChangelog(res.data.changelog)
        if (!res.data.versions) {
          return
        }
        const arr = [
          'iot-core',
          'iot-rule-engine',
          'iot-access',
          'iot-adapter',
          'iot-system',
          'iot-gateway',
          'iot-auth-center',
        ]
        // setVersionList(res.data.versions)
        // const serviceNameList = Object.keys(res.data.versions)
        setVersionList(() => {
          return arr.map((key) => {
            return {
              // @ts-ignore
              ...res.data.versions[key],
              serviceName: key,
            }
          })
        })
      }
    })
  }, [])

  const onCancel = useCallback(() => {
    setVisible(false)
  }, [])

  const items = useMemo(() => {
    if (systemInfo?.nodeType === 'EDGE') {
      return [
        {
          key: 'guide',
          icon: <Icon name="help1" size={16} />,
          label: <Link to="/guide">{t('$引导模式$')}</Link>,
        },
        {
          key: 'license',
          icon: <Icon name="refresh1" size={16} />,
          label: (
            <Upload
              className="license-uploader"
              beforeUpload={beforeUpload}
              customRequest={handleCustomRequest}
              listType="picture-card"
              showUploadList={false}
            >
              {t('$license更新$')}
            </Upload>
          ),
        },
        {
          key: 'version',
          icon: <Icon name="version" size={16} />,
          label: <div onClick={showVersionInfo}>{t('$版本信息$')}</div>,
        },
        {
          key: 'logout',
          icon: <Icon name="logout" size={16} />,
          label: <div onClick={logout}>{t('$退出登录$')}</div>,
        },
      ]
    } else {
      return [
        {
          key: 'guide',
          icon: <Icon name="help1" size={16} />,
          label: <Link to="/guide">{t('$引导模式$')}</Link>,
        },
        {
          key: 'version',
          icon: <Icon name="version" size={16} />,
          label: <div onClick={showVersionInfo}>{t('$版本信息$')}</div>,
        },
        {
          key: 'logout',
          icon: <Icon name="logout" size={16} />,
          label: <div onClick={logout}>{t('$退出登录$')}</div>,
        },
      ]
    }
  }, [beforeUpload, handleCustomRequest, logout, showVersionInfo, systemInfo?.nodeType, t])

  // const [logoInfo] = useUserResStore((state) => [state.logoInfo])
  const userInfo = useUserStore((state) => state.userInfo)
  const navigateTo = useNavigate()
  const validLincense = useCallback(async () => {
    const res: any = await LicenseApi.validLincense()
    if (res?.code === 200 && !res?.data.valid) {
      logout()
    }
  }, [logout])
  useEffect(() => {
    if (systemInfo?.nodeType === 'EDGE') {
      validLincense()
    }
  }, [systemInfo?.nodeType, validLincense])

  const [showAiChat, setShowAiChat] = useState(false)

  const onOpenAIChat = () => {
    setShowAiChat((pre) => !pre)
  }

  const lastLog = useMemo(() => {
    return parseLatestVersion(changelog, 'show-changelog')
  }, [changelog])

  const [logVisible, setLogVisible] = useState(false)
  return (
    <div className={styles.header}>
      <div
        className={styles['header-left']}
        onClick={() => {
          navigateTo('/home')
        }}
      >
        {/* <div className={styles['logo-container']}>
          <img src={systemInfo?.systemLogo || ''} className={styles.img} alt="logo Image" />
        </div> */}
        <div className={styles.name} title={t('$IoT物联网平台$')}>
          {systemInfo?.systemName || ''}
        </div>
      </div>

      <div className={styles['header-right']}>
        <Tooltip placement="left" title={t('$AI助手$')} color={'#579cf9'}>
          <img
            src={AI_Icon}
            style={{ width: 24, marginRight: 20 }}
            alt={t('$AI对话$')}
            onClick={onOpenAIChat}
          />
        </Tooltip>
        {i18n.language === 'zh_CN' && (
          <Icon name="english" size={18} onClick={onChangeLanguage} className={styles.icon} />
        )}

        {i18n.language === 'en_US' && (
          <Icon name="chinese" size={18} onClick={onChangeLanguage} className={styles.icon} />
        )}

        <Tooltip placement="left" title={t('$文档中心$')} color={'#579cf9'}>
          <div
            className={styles.icon}
            onClick={() => {
              const url = location.origin + '/document'
              window.open(url)
            }}
          >
            <Icon name="document" size={18} />
          </div>
        </Tooltip>

        <Dropdown
          overlayClassName="user-overlay"
          overlayStyle={{
            zIndex: 100001,
          }}
          menu={{
            items,
          }}
        >
          <div className={styles.username}>
            <Avatar
              size={36}
              icon={<UserOutlined />}
              src={userInfo?.headPhoto ? userInfo.imagePath + userInfo.headPhoto : ''}
            />
            <span className={styles.text} title={userInfo?.realName}>
              {userInfo?.realName}
            </span>
            <Icon name="dropdown" className={styles.arrow} />
          </div>
        </Dropdown>

        <Drawer
          placement={'right'}
          width={'100%'}
          onClose={onCancel}
          open={visible}
          style={{
            padding: 40,
          }}
          title={t('$服务版本信息$')}
        >
          <Markdown
            text={lastLog}
            onLinkClick={(eventId) => {
              if (eventId === 'show-changelog') {
                console.log('show-changelog')
                // 处理更新记录点击事件
                setLogVisible(true)
              }
            }}
          />
          {versionList.map((item) => {
            return (
              <div key={item.serviceName} className={styles['version-item']}>
                <div className={styles['version-name']}>{item.serviceName}</div>
                {!!item.buildVersion && (
                  <div className={styles['version-info']}>
                    <div className={styles['version-text']}>
                      <span className={styles['version-label']}>{t('$版本号$')}：</span>{' '}
                      {item.buildVersion}
                    </div>
                    <div className={styles['version-text']}>
                      <span className={styles['version-label']}>{t('$编译时间$')}：</span>{' '}
                      {item.buildTime}
                    </div>
                    <div className={styles['version-text']}>
                      <span className={styles['version-label']}>{t('$Git版本$')}：</span>{' '}
                      {item.gitCommitIdAbbr}
                    </div>
                    <div className={styles['version-text']}>
                      <span className={styles['version-label']}>{t('$Git最后提交时间$')}：</span>{' '}
                      {item.commitTime}
                    </div>
                    <div className={styles['version-text']}>
                      <span className={styles['version-label']}>{t('$最新报告时间$')}：</span>{' '}
                      {item.postTime}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </Drawer>
        <Drawer
          placement={'right'}
          width={'100%'}
          open={logVisible}
          onClose={() => setLogVisible(false)}
          title={t('$更新记录$')}
          footer={null}
          zIndex={9999}
        >
          <Markdown text={changelog} />
        </Drawer>
      </div>
      {showAiChat && <AiChat onClose={() => setShowAiChat(false)} />}
    </div>
  )
}
export default SubHeader
