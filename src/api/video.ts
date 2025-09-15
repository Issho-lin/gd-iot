/*
 * @Author: liuyue
 * @Date: 2024-09-29 09:26:18
 * @LastEditors: liuyue
 * @LastEditTime: 2025-02-19 17:02:55
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { GET, POST } from '@/api/request'

export type DevicePage = Page

/**
 * 分页查询国标设备
 * @param params
 * @returns
 */
export const getDevicePage = (params: DevicePage) => {
  return GET('/core/gb/device/page', params)
}

export type ReqUpdateDevicePage = {
  deviceId: number
  name: string
}
/**
 * 更新国标设备
 * @param params
 * @returns
 */
export const updateDevicePage = (params: ReqUpdateDevicePage) => {
  return POST('/core/gb/device/update', params)
}

/**
 * 删除
 * @param params
 * @returns
 */
export const deleteTag = (params: { deviceId: number }) => {
  return POST('/core/gb/device/delete', params)
}

export type ReqTransport = {
  deviceId: number
  mode: string
}

/**
 * 修改流传输模式
 * @param params
 * @returns
 */
export const updataTransport = (params: ReqTransport) => {
  return POST('/core/gb/device/transport', params)
}

/**
 * 同步通道信息
 * @param params
 * @returns
 */
export const syncDevice = (params: { deviceId: number }) => {
  return GET(`/core/gb/device/sync/${params.deviceId}`)
}

/**
 *获取同步状态
 * @param params
 * @returns
 */
export const getSyncStatus = (params: { deviceId: number }) => {
  return GET(`/core/gb/device/syncStatus/${params.deviceId}`)
}

export type ChannelPage = Page & {
  query?: string
  online?: string
  channelType?: string
}

/**
 * 分页查询国标设备通道
 * @param params
 * @returns
 */
export const getChannelPage = (params: ChannelPage) => {
  return GET('/core/gb/channel/page', params)
}

/**
 * 更新国标设备
 * @param params
 * @returns
 */
export const updateChannelPage = (params: any) => {
  return POST('/core/gb/channel/update', params)
}

/**
 * 开启/关闭通道音频
 * @param params
 * @returns
 */
export const updateChannelAudio = (params: { channelId: number; audio: boolean }) => {
  return POST('/core/gb/channel/audio/update', params)
}

export type ReqStreamIdentification = {
  deviceId: number
  channelId: number
  streamIdentification: string
}

/**
 * 切换码流类型
 * @param params
 * @returns
 */
export const updataStreamIdentification = (params: ReqStreamIdentification) => {
  return POST('/core/gb/channel/changeStreamIdentification', params)
}

export type ReqVideo = {
  deviceId: number
  channelId: number
}

/**
 * 开始播放
 * @param params
 * @returns
 */
export const startPlay = (params: ReqVideo) => {
  return GET(`/core/gb/play/start/${params.deviceId}/${params.channelId}`)
}

/**
 *结束播放
 * @param params
 * @returns
 */
export const stopPlay = (params: ReqVideo) => {
  return GET(
    `/core/gb/play/stop/${params.deviceId}/${params.channelId}`,
    params,
    undefined,
    'have-message',
  )
}

export type ReqControl = {
  deviceId: number
  channelId: number
  command: string
  horizonSpeed: number
  verticalSpeed: number
  zoomSpeed: number
}

/**
 * 云台控制
 * @param params
 * @returns
 */
export const handleControl = (params: ReqControl) => {
  return GET(
    `/core/gb/ptz/control/${params.deviceId}/${params.channelId}`,
    {
      command: params.command,
      horizonSpeed: params.horizonSpeed,
      verticalSpeed: params.verticalSpeed,
      zoomSpeed: params.zoomSpeed,
    },
    undefined,
    'have-message',
  )
}

export type ReqCommonControl = {
  deviceId: number
  channelId: number
  cmdCode: number //129、130、131分别代表预置位设置、调用、删除
  parameter1: number //传0
  parameter2: number //预置位编号，范围1~255
  combindCode2: number //传0
}

/**
 * 通用控制命令
 * @param params
 * @returns
 */
export const handleCommonControl = (params: ReqCommonControl) => {
  return GET(
    `/core/gb/ptz/common/control/${params.deviceId}/${params.channelId}`,
    {
      cmdCode: params.cmdCode,
      parameter1: params.parameter1,
      parameter2: params.parameter2,
      combindCode2: params.combindCode2,
    },
    undefined,
    'have-message',
  )
}

export type ReqRecord = {
  deviceId: number
  channelId: number
  startTime: string
  endTime: string
}

/**
 * 查询录像列表
 * @param params
 * @returns
 */
export const getRecord = (params: ReqRecord) => {
  return GET(`/core/gb/record/query/${params.deviceId}/${params.channelId}`, {
    startTime: params.startTime,
    endTime: params.endTime,
  })
}

/**
 * 开始录像播放
 * @param params
 * @returns
 */
export const startRecord = (params: ReqRecord) => {
  return GET(`/core/gb/record/playback/start/${params.deviceId}/${params.channelId}`, {
    startTime: params.startTime,
    endTime: params.endTime,
  })
}

/**
 * 暂停录像播放
 * @param params
 * @returns
 */
export const pauseRecord = (params: { streamId: number }) => {
  return GET(
    `/core/gb/record/playback/pause/${params.streamId}`,
    undefined,
    undefined,
    'have-message',
  )
}

/**
 * 恢复录像播放
 * @param params
 * @returns
 */
export const resumeRecord = (params: { streamId: number }) => {
  return GET(
    `/core/gb/record/playback/resume/${params.streamId}`,
    undefined,
    undefined,
    'have-message',
  )
}

export type ReqStopRecord = {
  deviceId: number
  channelId: number
  streamId: number
}

/**
 * 停止录像回放
 * @param params
 * @returns
 */
export const stopRecord = (params: ReqStopRecord) => {
  return GET(
    `/core/gb/record/playback/stop/${params.deviceId}/${params.channelId}/${params.streamId}`,
  )
}

export type ResVideoTalk = {
  streamInfo: {
    rtc: string
    rtcs: string
  }
}

/** 国标语音对讲 */
export const startTalkApi = (params: { deviceId: string; channelId: string }) => {
  return GET<ResVideoTalk>(`/core/gb/play/broadcast/start/${params.deviceId}/${params.channelId}`)
}

export const stopTalkApi = (params: { deviceId: string; channelId: string }) => {
  return GET(`/core/gb/play/broadcast/stop/${params.deviceId}/${params.channelId}`)
}

export type ResUserInfo = {
  pushKey: string
  username: string
  id: number
}
export const getUserinfoApi = () => {
  return GET<ResUserInfo>('/core/gb/user/userinfo')
}
