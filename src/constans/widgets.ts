/*
 * @Author: liuyue
 * @Date: 2023-05-08 14:54:58
 * @LastEditors: liuyue
 * @LastEditTime: 2024-11-26 15:04:56
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { generateMapToOptions } from '@/utils/tools'
/**
 * 控件编码
 */
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'constans'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'constans',
  })
}
export enum Widgets {
  RELEVANCE = 'relevance',
  ADD = 'add',
  DETAIL = 'detail',
  EDIT = 'edit',
  DELETE = 'delete',
  BATCHDELETE = 'batchDelete',
  AUTH = 'auth',
  INVOKE = 'invoke',
  DEFINEMODEL = 'defineModel',
  RELEASE = 'release',
  RULE = 'rule',
  VIEW = 'view',
  UNBIND = 'unbind',
  ALARM = 'alarm',
  SUBDEVICE = 'subdevice',
  MODELTSL = 'modeltsl',
  IMPORT = 'import',
  EXPORTMODEL = 'exportModel',
  HISTORICALVERSION = 'historicalVersion',
  FREEZE = 'freeze',
  SYNCHRO = 'synchro',
  DISASSOCIATE = 'disassociate',
  COPY = 'copy',
  ALARMPUSH = 'alarmPush',
  REMOVEALARM = 'removeAlarm',
  DYNAMICCONFIGURATION = 'dynamicConfiguration',
  ENABLE = 'enable',
  GOTOEDIT = 'gotoEdit',
  ADDAPP = 'addApp',
  VIDEO = 'video',
  DOWNLOAD = 'download',
  BATCHUPGRADE = 'batchUpgrade',
  VERIFY = 'verify',
  CANCELUPGRADE = 'cancelUpgrade',
  REUPGRADE = 'reUpgrade',
  UPVOTE = 'upvote',
  SUBMIT = 'submit',
  SUBMITCHAT = 'submitChat',
  RESETCHAT = 'resetChat',
  REMOTEDEBUGGING = 'remoteDebugging',
  BIND = 'bind',
  CHANNEL = 'channel',
  STOP = 'stop',
  VIDEORECORD = 'videoRecord',
  EXPORT = 'export',
  RENEWAL = 'renewal',
}

/**
 * 控件码表
 */
export const WidgetsMap = new Map([
  [Widgets.ADD, t('$新增$')],
  [Widgets.EDIT, t('$编辑$')],
  [Widgets.DETAIL, t('$详情$')],
  [Widgets.VIEW, t('$查看$')],
  [Widgets.DELETE, t('$删除$')],
  [Widgets.BATCHDELETE, t('$批量删除$')],
  [Widgets.AUTH, t('$授权$')],
  [Widgets.INVOKE, t('$启用/禁用$')],
  [Widgets.DEFINEMODEL, t('$定义物模型$')],
  [Widgets.RELEASE, t('$发布/取消发布$')],
  [Widgets.RULE, t('$定义规则$')],
  [Widgets.UNBIND, t('$解除绑定$')],
  [Widgets.ALARM, t('$告警$')],
  [Widgets.SUBDEVICE, t('$子设备管理$')],
  [Widgets.MODELTSL, t('$物模型TSL$')],
  [Widgets.IMPORT, t('$导入$')],
  [Widgets.EXPORTMODEL, t('$导出物模型$')],
  [Widgets.HISTORICALVERSION, t('$查看历史版本$')],
  [Widgets.FREEZE, t('$冻结$')],
  [Widgets.SYNCHRO, t('$同步$')],
  [Widgets.DISASSOCIATE, t('$解除关联$')],
  [Widgets.RELEVANCE, t('$关联$')],
  [Widgets.COPY, t('$复制$')],
  [Widgets.ALARMPUSH, t('$告警推送$')],
  [Widgets.REMOVEALARM, t('$手动消警$')],
  [Widgets.DYNAMICCONFIGURATION, t('$动参配置$')],
  [Widgets.ENABLE, t('$启用$')],
  [Widgets.GOTOEDIT, t('$前往编辑$')],
  [Widgets.ADDAPP, t('$新增订阅$')],
  [Widgets.VIDEO, t('$播放$')],
  [Widgets.DOWNLOAD, t('$下载$')],
  [Widgets.BATCHUPGRADE, t('$批量升级$')],
  [Widgets.VERIFY, t('$验证$')],
  [Widgets.CANCELUPGRADE, t('$取消升级$')],
  [Widgets.REUPGRADE, t('$重新升级$')],
  [Widgets.UPVOTE, t('$点赞$')],
  [Widgets.SUBMIT, t('$提交$')],
  [Widgets.SUBMITCHAT, t('$发起对话$')],
  [Widgets.RESETCHAT, t('$清除对话$')],
  [Widgets.REMOTEDEBUGGING, t('$远程调试$')],
  [Widgets.BIND, t('$绑定$')],
  [Widgets.CHANNEL, t('$通道$')],
  [Widgets.STOP, t('$停止$')],
  [Widgets.VIDEORECORD, t('$设备录像$')],
  [Widgets.EXPORT, t('$导出$')],
  [Widgets.RENEWAL, t('$续期$')],
])

/**
 * 控件下拉列表
 */
export const WidgetsOpt = generateMapToOptions(WidgetsMap)
