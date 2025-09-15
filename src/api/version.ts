import { GET } from './request'

export type ResVersionList = {
  changelog: string
  versions: {
    key: {
      gitUrl: string
      gitBranch: string
      gitCommitId: string
      gitCommitIdAbbr: string
      buildTime: string
      buildVersion: string
      commitTime: string
      postTime: string
    }
  }
}

export const getVersionListApi = () => {
  return GET<ResVersionList>('/system/systemConfiguration/version')
}
