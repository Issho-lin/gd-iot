import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'components'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'components',
  })
}
export const globalContextDefaultData = {
  language: {
    // 面板标题,
    // panel title,
    paneTitle: {
      second: t('$秒$'),
      minute: t('$分$'),
      hour: t('$时$'),
      day: t('$日$'),
      month: t('$月$'),
      week: t('$周$'),
      year: t('$年$'),
    },
    // assign  指定
    assign: t('$指定$'),
    // Don't assign  不指定
    donTAssign: t('$不指定$'),
    // Every minute ...   每一秒钟、每一分钟
    everyTime: {
      second: t('$每秒钟$'),
      minute: t('$每分钟$'),
      hour: t('$每小时$'),
      day: t('$每日$'),
      month: t('$每月$'),
      week: t('$每周$'),
      year: t('$每年$'),
    },
    // weel option  周选项
    week: {
      sun: t('$日$'),
      mon: t('$一$'),
      tue: t('$二$'),
      wed: t('$三$'),
      thu: t('$四$'),
      fri: t('$五$'),
      sat: t('$六$'),
    },
    // from [a] to [b] [unit], executed once [unit]    a 到 b 每一个时间单位执行一次
    aTob: {
      second: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$从$')}
          {AInput} - {BInput}
          {t('$秒，每秒执行一次$')}
        </span>
      ),
      minute: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$到$')}
          {BInput}
          {t('$分$')}
        </span>
      ),
      hour: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$到$')}
          {BInput}
          {t('$时$')}
        </span>
      ),
      day: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$到$')}
          {BInput}
          {t('$日$')}
        </span>
      ),
      month: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$到$')}
          {BInput}
          {t('$月$')}
        </span>
      ),
      week: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从星期$')}
          {AInput}
          {t('$到星期$')}
          {BInput}
        </span>
      ),
      year: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$到$')}
          {BInput}
          {t('$年$')}
        </span>
      ),
    },
    // from [a] [unit] start, every [b] Execute once [unit]   从 a 开始, 每一个时间单位执行一次
    aStartTob: {
      second: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$从$')}
          {AInput}
          {t('$秒开始，每$')}
          {BInput}
          {t('$秒执行一次$')}
        </span>
      ),
      minute: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$分开始，每$')}
          {BInput}
          {t('$分执行一次$')}
        </span>
      ),
      hour: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$时开始，每$')}
          {BInput}
          {t('$小时执行一次$')}
        </span>
      ),
      day: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$日开始，每$')}
          {BInput}
          {t('$日执行一次$')}
        </span>
      ),
      month: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$周期从$')}
          {AInput}
          {t('$日开始，每$')}
          {BInput}
          {t('$月执行一次$')}
        </span>
      ),
      // [n] in the NTH week of this month    本月第 n 周的 星期[n] 执行一次
      week: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$第$')}
          {AInput}
          {t('$周的星期$')}
          {BInput}
        </span>
      ),
      // 本月的最后一个 星期[n] 执行一次
      week2: (AInput: React.ReactNode) => (
        <span>
          {t('$本月的最后一个星期$')}
          {AInput}
        </span>
      ),
      year: (AInput: React.ReactNode, BInput: React.ReactNode) => (
        <span>
          {t('$从$')}
          {AInput}
          {t('$年开始，每$')}
          {BInput}
          {t('$年执行一次$')}
        </span>
      ),
    },
  },
  minYear: new Date().getFullYear(),
  maxYear: new Date().getFullYear() + 2,
}
