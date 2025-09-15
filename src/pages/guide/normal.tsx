/*
 * @Author: liuyue
 * @Date:  2023-05-11 09:32:48
 * @LastEditors: linqibin
 * @LastEditTime: 2025-08-15 11:24:11
 * @Description: 引导页
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import styles from './normal.module.less'
import { Button } from 'antd'
import { Link } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { data } from './const'
import { useTranslation } from 'react-i18next'
const NormalGuide: React.FC = () => {
  const { t } = useTranslation('guide')
  const navigateTo = useNavigate()
  return (
    <div className={styles.guide}>
      <div className={styles.main}>
        <div className={styles.top}>
          <div className={styles.subtitle}>{t('$如何快速上手IoT物联网平台?$')}</div>
          <div className={styles.title}>{t('$欢迎使用 IoT 物联网平台$')}</div>
          <div className={styles.experience}>
            <Link to="/home">{t('$立即体验$')}</Link>
            <div
              className={styles.icon}
              onClick={() => {
                navigateTo({
                  pathname: '/home',
                })
              }}
            />
          </div>
        </div>

        <div className={styles.content}>
          {data.map((item) => {
            return (
              <div className={styles.item} key={item.key}>
                <div className={styles.img}>
                  <img src={item.bg} alt="" />
                </div>

                <div className={styles.description}>{item.description}</div>

                <Button
                  className={styles.icon}
                  onClick={() => {
                    navigateTo({
                      pathname: item.url,
                    })
                  }}
                >
                  {' '}
                  {item.buttonInfo}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
export default NormalGuide
