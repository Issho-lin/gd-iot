/*
 * @Author: liuyue
 * @Date: 2023-07-11 18:30:26
 * @LastEditors: liuyue
 * @LastEditTime: 2023-08-22 15:01:17
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { BasicApi } from '@api'
import styles from './index.module.less'
import { useQuery } from '@tanstack/react-query'

const Document: React.FC = () => {
  // useEffect(() => {
  //     setTimeout(() => {
  //         let iframe = document.getElementById('myIframe')
  //         let iframeDoc = iframe?.contentWindow?.document
  //         console.log(iframe, iframeDoc)
  //     }, 5000)
  // }, [])

  //告警数报表
  const { data: urlData } = useQuery(['alarmData'], async () => {
    const res: any = await BasicApi.getForwardDocumentsPage()
    return res.data
  })

  return (
    <div className={styles.ifrBody}>
      <iframe src={urlData} frameBorder="0" seamless className={styles.ifr} id="myIframe" />
    </div>
  )
}
export default Document
