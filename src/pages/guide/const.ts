import icon1 from '@/assets/img/guide/icon1.png'
import icon2 from '@/assets/img/guide/icon2.png'
import icon3 from '@/assets/img/guide/icon3.png'
import icon4 from '@/assets/img/guide/icon4.png'
import icon5 from '@/assets/img/guide/icon5.png'
import icon6 from '@/assets/img/guide/icon6.png'
import leftIcon1 from '@/assets/img/guide/leftIcon1.png'
import leftIcon2 from '@/assets/img/guide/leftIcon2.png'
import leftIcon3 from '@/assets/img/guide/leftIcon3.png'
import bg1 from '@/assets/img/guide/bg1.png'
import bg2 from '@/assets/img/guide/bg2.png'
import bg3 from '@/assets/img/guide/bg3.png'
import bg4 from '@/assets/img/guide/bg4.png'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'guide'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'guide',
  })
}
export const leftData = [
  {
    content: t(
      '$loT聚焦于楼宇建筑领域的设备对接，服务于智慧社区、智慧楼宇、智慧园区、低碳节能等解决方案集成应用。$',
    ),
    icon: leftIcon1,
  },
  {
    content: t(
      '$南向支持多协议设备对接，将海量设备数据采集上云，在云端对数据进行加工、处理、存储，提供给北向应用平台进行快速组合封装。$',
    ),
    icon: leftIcon2,
  },
  {
    content: t('$支持云端部署、边端部署、私有化部署等多种方式，支持云边协同。$'),
    icon: leftIcon3,
  },
]
export const rightData = [
  {
    title: t('$设备接入能力$'),
    content: [
      t('$支持多种主流物联网协议$'),
      t('$支持自定义协议的适配接入$'),
      t('$边缘接入集成主流行业协议、主流厂商协议插成设备接入$'),
      t('$产品提供统的数据接入规范$'),
    ],
    icon: icon1,
  },
  {
    title: t('$海量连接能力$'),
    content: [t('$单实例可支持百万连接$'), t('$服务支持横向扩容，可按需弹性扩展$')],
    icon: icon2,
  },
  {
    title: t('$即插即用能力$'),
    content: [
      t('$聚焦于楼宇建筑领域设备对接$'),
      t('$标准协议3天内完成设备接入，非标协议1周完成设备接入$'),
      t('$支持边端快速部署与快速交付$'),
    ],
    icon: icon3,
  },
  {
    title: t('$产品能力$'),
    content: [
      t('$具备产品能力,支持设备属性、事件、告警$'),
      t('$具备规则引擎能力，灵活的数据路由策略$'),
      t('$具备场导联动、告答推送能力$'),
    ],
    icon: icon4,
  },
  {
    title: t('$设备运维能力$'),
    content: [
      t('$设备动态注册管理能力$'),
      t('$设备信息管理、台账管理能力$'),
      t('$设备智能诊断能力$'),
    ],
    icon: icon5,
  },
  {
    title: t('$开放能力$'),
    content: [t('$提供丰富的API$'), t('$提供标准接入能力$')],
    icon: icon6,
  },
]
export const data = [
  {
    key: 1,
    description: t(
      '$产品是对设备是什么，能做什么的描述，包括设备身份标识、描述信息，以及设备的属性(properties)、服务(services)、事件(events)等。$',
    ),
    buttonInfo: t('$创建产品$'),
    bg: bg1,
    url: '/device/model',
  },
  {
    key: 2,
    description: t(
      '$设备是对真实物理硬件在IoT物联网平台的一个映射，把真实物理硬件虚拟成一个设备在IoT物联网平台进行管理。$',
    ),
    buttonInfo: t('$添加设备$'),
    bg: bg2,
    url: '/device/management',
  },
  {
    key: 3,
    description: t('$告警配置是通过可视化的方式定义IoT物联网平台内设备的告警规则。$'),
    buttonInfo: t('$添加告警配置$'),
    bg: bg3,
    url: '/rule-engine/alarm',
  },
  {
    key: 4,
    description: t('$场景联动是通过可视化的方式定义IoT物联网平台内设备之间联动规则。$'),
    buttonInfo: t('$添加场景联动$'),
    bg: bg4,
    url: '/rule-engine/scene',
  },
]
