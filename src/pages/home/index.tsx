/*
 * @Author: liuyue
 * @Date: 2023-08-24 11:28:52
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-18 16:03:04
 * @Description: 首页
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

// import { BasicApi } from '@api'
// import { useQuery } from '@tanstack/react-query'
// import NormalHome from './normal'
import ShowHome from './show'

const Home: React.FC = () => {
  // const { data: isShow } = useQuery(['appPage'], async () => {
  //   const res: any = await BasicApi.getSystemInfo()
  //   const environment = res?.data?.environment
  //   return environment && ['uat', 'k8s-test', 'show']?.includes(environment)
  // })

  //return <div>{isShow !== undefined ? isShow ? <ShowHome /> : <NormalHome /> : <div />}</div>
  return (
    <div>
      <ShowHome />
    </div>
  )
}
export default Home
