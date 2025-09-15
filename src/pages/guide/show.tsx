/* eslint-disable react/no-array-index-key */
/*
 * @Author: liuyue
 * @Date:  2023-05-11 09:32:48
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-24 11:28:52
 * @Description: 引导页
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import styles from './show.module.less'
import { Link } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { leftData, rightData } from './const'
import { useTranslation } from 'react-i18next'
import cx from 'classnames'

const ShowGuide: React.FC = () => {
  const { t } = useTranslation('guide')
  const { i18n } = useTranslation()
  const navigateTo = useNavigate()
  return (
    <div className={cx(styles.guide, { [styles.en]: i18n.language === 'en_US' })}>
      <div className={styles.left}>
        <div className={styles.top}>
          <div className={styles.title}>{t('$欢迎使用IoT物联网平台$')}</div>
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
          {leftData?.map((item, index) => {
            return (
              <div className={styles.item} key={index}>
                <div className={styles.img}>
                  <img src={item.icon} alt="" />
                </div>

                <div className={styles.description}>{item.content}</div>
              </div>
            )
          })}
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.header}>{t('$海量设备 - 高效接入 - 数据底座$')}</div>
        <div className={styles.content}>
          {rightData?.map((item, index) => {
            return (
              <div className={styles.item} key={index}>
                <div className={styles.info}>
                  <div className={styles.img}>
                    <img src={item.icon} alt="" />
                  </div>

                  <div className={styles.description}>
                    <div className={styles.title}>{item.title}</div>
                    {item.content?.map((item1, index1) => {
                      return (
                        <div className={styles.contentItem} key={index1}>
                          {item1}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
export default ShowGuide
