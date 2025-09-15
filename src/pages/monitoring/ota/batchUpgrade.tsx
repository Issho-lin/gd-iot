/*
 * @Author: liuyue
 * @Date: 2023-07-25 10:49:51
 * @LastEditors: liuyue
 * @LastEditTime: 2024-02-05 09:38:11
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Icon, Modal } from '@components'
import type { FormInstance } from 'antd'
import { DatePicker, Form, InputNumber, Radio, Select, Tooltip } from 'antd'
import { useEffect, useMemo, useState } from 'react'
const RadioGroup = Radio.Group
import './add.module.less'
import { retryIntervalOp, scopeTypeOp, upgradeTimeOp } from './const'
import type { RangePickerProps } from 'antd/es/date-picker'
import dayjs from 'dayjs'
import { range } from 'lodash'
import useProject from '@/hooks/useProject'
import { useQuery } from '@tanstack/react-query'
import { OtaApi } from '@/api/monitoring'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
  productKey: any
  version?: string
}
const BatchUpgrade: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  id,
  productKey,
  version,
}) => {
  const { t } = useTranslation('monitoring')
  const { data: projectList } = useProject(['projectList'])
  const [planStrategyType, setPlanStrategyType] = useState('STATIC')
  const [scopeType, setScopeType] = useState<any>()
  const [retryInterval, setRetryInterval] = useState<any>()
  const [upgradeTime, setUpgradeTime] = useState<any>()
  const [upgradeStartTime, setUpgradeStartTime] = useState<any>()
  const onFormFinish = (value: any) => {
    onFinish?.({
      ...value,
      pkgId: id,
      upgradeStartTime: value.upgradeStartTime
        ? new Date(value.upgradeStartTime.format('YYYY-MM-DD HH:mm:ss')).getTime()
        : undefined,
      upgradeStopTime: value.upgradeStopTime
        ? new Date(value.upgradeStopTime.format('YYYY-MM-DD HH:mm:ss')).getTime()
        : undefined,
    })
  }
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    }
  }, [form, visible])
  useEffect(() => {
    if (visible) {
      form.setFieldsValue({
        planStrategyType: 'STATIC',
        pushFreq: 10,
        maxRetryNumber: 5,
        deviceTimeout: '60',
        coverPrePlan: 'false',
        retryInterval: 'DO_NOT_RETRY',
        upgradeTimeType: 'AT_ONCE',
        onlyForNewUploadVersion: 'false',
      })
      setPlanStrategyType('STATIC')
      setRetryInterval('DO_NOT_RETRY')
      setUpgradeTime('AT_ONCE')
      setScopeType(undefined)
    }
  }, [form, visible])
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    //开始时间需距当前时间最短10分钟，最长7天
    return (
      (current && current?.format('YYYY-MM-DD') < dayjs()?.format('YYYY-MM-DD')) ||
      current?.format('YYYY-MM-DD') > dayjs().add(6, 'day')?.format('YYYY-MM-DD')
    )
  }
  const disabledDateTime = (date: any) => {
    //第一天
    if (date && date?.format('DD') === dayjs()?.format('DD')) {
      const [h, m, s] = dayjs().add(10, 'minute')?.format('HH:mm:ss').split(':')
      //第一天相同小时
      if (h === date?.format('HH:mm:ss').split(':')[0]) {
        return {
          disabledHours: () => range(0, 24).splice(0, parseInt(h, 10)),
          disabledMinutes: () => range(0, parseInt(m, 10)),
          disabledSeconds: () => range(0, parseInt(s, 10)),
        }
      } else {
        return {
          disabledHours: () => range(0, 24).splice(0, parseInt(h, 10)),
        }
      }

      //第7天
    } else if (date && date?.format('DD') === dayjs()?.add(6, 'day')?.format('DD')) {
      const [h, m, s] = dayjs().format('HH:mm:ss').split(':')
      //第7天相同小时
      if (h === date?.format('HH:mm:ss').split(':')[0]) {
        return {
          disabledHours: () => range(0, 24).splice(parseInt(h, 10) + 1, 24),
          disabledMinutes: () => range(parseInt(m, 10) + 1, 60),
          disabledSeconds: () => range(parseInt(s, 10), 60),
        }
      } else {
        return {
          disabledHours: () => range(0, 24).splice(parseInt(h, 10) + 1, 24),
        }
      }
    } else {
      return {}
    }
  }
  const disabledEndDate: RangePickerProps['disabledDate'] = (current) => {
    //结束时间不选择代表不会强制结束，结束时间距开始时间最短1小时，最长30天
    return (
      (current &&
        upgradeStartTime &&
        current?.format('YYYY-MM-DD') < upgradeStartTime?.add(1, 'hour')?.format('YYYY-MM-DD')) ||
      current?.format('YYYY-MM-DD') > upgradeStartTime?.add(30, 'day')?.format('YYYY-MM-DD')
    )
  }
  const disabledEndDateTime = (date: any) => {
    //第一天
    if (date && date?.format('DD') === upgradeStartTime?.format('DD')) {
      const [h, m, s] = upgradeStartTime.add(1, 'hour')?.format('HH:mm:ss').split(':')
      //第一天相同小时
      if (h === date?.format('HH:mm:ss').split(':')[0]) {
        return {
          disabledHours: () => range(0, 24).splice(0, parseInt(h, 10)),
          disabledMinutes: () => range(0, parseInt(m, 10)),
          disabledSeconds: () => range(0, parseInt(s, 10)),
        }
      } else {
        return {
          disabledHours: () => range(0, 24).splice(0, parseInt(h, 10)),
        }
      }

      //第30天
    } else if (date && date?.format('DD') === upgradeStartTime?.add(30, 'day')?.format('DD')) {
      const [h, m, s] = upgradeStartTime.format('HH:mm:ss').split(':')
      //第30天相同小时
      if (h === date?.format('HH:mm:ss').split(':')[0]) {
        return {
          disabledHours: () => range(0, 24).splice(parseInt(h, 10) + 1, 24),
          disabledMinutes: () => range(parseInt(m, 10) + 1, 60),
          disabledSeconds: () => range(parseInt(s, 10) + 1, 60),
        }
      } else {
        return {
          disabledHours: () => range(0, 24).splice(parseInt(h, 10) + 1, 24),
        }
      }
    } else {
      return {}
    }
  }
  const params = useMemo(() => {
    return {
      productKey,
      pageSize: 1000,
      pageNum: 1,
      orders: 'create_time.desc',
    }
  }, [productKey])

  // 获取版本号列表
  const { data: versionOp } = useQuery(['versionOp', params, visible], async () => {
    if (!visible) {
      return []
    }
    const res: any = await OtaApi.getOtaPackagePage(params)
    return res.data?.records
      ?.map((item: { version: any }) => {
        return {
          label: item.version,
          value: item.version,
        }
      })
      ?.filter((item: { value: string | undefined }) => item.value !== version)
  })
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={700}
      title={t('$批量升级$')}
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
        <Form.Item
          name="planStrategyType"
          label={t('$升级方式$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <RadioGroup
            name="radiogroup"
            defaultValue={1}
            value={planStrategyType}
            onChange={(e) => {
              setPlanStrategyType(e.target.value)
            }}
          >
            <Radio value="STATIC">{t('$静态升级$')}</Radio>
            <Radio value="DYNAMIC">{t('$动态升级$')}</Radio>
          </RadioGroup>
        </Form.Item>

        <Form.Item
          name="scopeType"
          label={t('$升级范围$')}
          rules={[
            {
              required: true,
              message: t('$请选择升级范围$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择升级范围$')}
            options={scopeTypeOp}
            allowClear
            showSearch
            optionFilterProp="label"
            value={scopeType}
            onChange={(v) => {
              setScopeType(v)
            }}
          />
        </Form.Item>
        {scopeType && scopeType === 'PROJECT' && (
          <Form.Item
            name="projectCode"
            label={t('$项目空间$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Select
              placeholder={t('$请选择项目$')}
              fieldNames={{
                value: 'extra',
              }}
              options={projectList}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
        )}

        <Form.Item
          name="upgradeTimeType"
          label={t('$升级时间$')}
          rules={[
            {
              required: false,
              message: t('$请选择升级时间$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择升级时间$')}
            options={upgradeTimeOp}
            allowClear
            showSearch
            optionFilterProp="label"
            value={upgradeTime}
            onChange={(v) => {
              setUpgradeTime(v)
            }}
          />
        </Form.Item>
        {upgradeTime && upgradeTime === 'BY_TIME' && (
          <Form.Item
            name="upgradeStartTime"
            label={
              <div>
                <span
                  style={{
                    marginRight: '6px',
                  }}
                >
                  {t('$升级开始时间$')}
                </span>
                <Tooltip
                  placement="top"
                  title={t('$开始时间需距当前时间最短10分钟，最长7天$')}
                  color={'#fff'}
                >
                  <div
                    style={{
                      display: 'inline-block',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
                  </div>
                </Tooltip>
              </div>
            }
            rules={[
              {
                required: true,
                message: t('$请选择升级开始时间$'),
              },
            ]}
          >
            <DatePicker
              format="YYYY-MM-DD HH:mm:ss"
              disabledDate={disabledDate}
              disabledTime={disabledDateTime}
              style={{
                width: '100%',
              }}
              showTime
              value={upgradeStartTime}
              showNow={false}
              onChange={(val: any) => {
                setUpgradeStartTime(val)
                form.setFieldValue('upgradeStartTime', val)
                form.setFieldValue('upgradeStopTime', undefined)
              }}
            />
          </Form.Item>
        )}
        {upgradeTime && upgradeTime === 'BY_TIME' && (
          <Form.Item
            name="upgradeStopTime"
            rules={[
              {
                required: false,
              },
            ]}
            label={
              <div>
                <span
                  style={{
                    marginRight: '6px',
                  }}
                >
                  {t('$升级结束时间$')}
                </span>
                <Tooltip
                  placement="top"
                  title={t(
                    '$结束时间不选择代表不会强制结束，结束时间距开始时间最短1小时，最长30天$',
                  )}
                  color={'#fff'}
                >
                  <div
                    style={{
                      display: 'inline-block',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
                  </div>
                </Tooltip>
              </div>
            }
          >
            <DatePicker
              format="YYYY-MM-DD HH:mm:ss"
              disabledDate={disabledEndDate}
              disabledTime={disabledEndDateTime}
              style={{
                width: '100%',
              }}
              showTime
              showNow={false}
              disabled={!upgradeStartTime}
            />
          </Form.Item>
        )}
        <Form.Item
          name="oldVersion"
          label={t('$待升级版本号$')}
          rules={[
            {
              required: planStrategyType === 'DYNAMIC',
              message: t('$请选择待升级版本号$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择待升级版本号$')}
            options={versionOp}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        <Form.Item
          name="pushFreq"
          rules={[
            {
              required: true,
            },
          ]}
          label={
            <div>
              <span
                style={{
                  marginRight: '6px',
                }}
              >
                {t('$升级包推送速率$')}
              </span>
              <Tooltip placement="top" title={t('$范围10-1000的整数$')} color={'#fff'}>
                <div
                  style={{
                    display: 'inline-block',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
                </div>
              </Tooltip>
            </div>
          }
        >
          <InputNumber
            placeholder={t('$请输入升级包推送速率（10~1000）$')}
            maxLength={4}
            min={10}
            max={1000}
            defaultValue={10}
            style={{
              width: '100%',
            }}
          />
        </Form.Item>

        <Form.Item
          name="retryInterval"
          label={t('$升级失败重试间隔$')}
          rules={[
            {
              required: false,
              message: t('$请选择升级失败重试间隔$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择升级失败重试间隔$')}
            options={retryIntervalOp}
            allowClear
            showSearch
            optionFilterProp="label"
            value={retryInterval}
            onChange={(value) => {
              setRetryInterval(value)
            }}
          />
        </Form.Item>

        {retryInterval && retryInterval !== 'DO_NOT_RETRY' && (
          <Form.Item
            name="maxRetryNumber"
            rules={[
              {
                required: true,
              },
            ]}
            label={
              <div>
                <span
                  style={{
                    marginRight: '6px',
                  }}
                >
                  {t('$重试次数$')}
                </span>
                <Tooltip placement="top" title={t('$范围1-100的整数$')} color={'#fff'}>
                  <div
                    style={{
                      display: 'inline-block',
                      cursor: 'pointer',
                    }}
                  >
                    <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
                  </div>
                </Tooltip>
              </div>
            }
          >
            <InputNumber
              placeholder={t('$请输入重试次数（1~100）$')}
              maxLength={4}
              min={1}
              max={100}
              defaultValue={5}
              style={{
                width: '100%',
              }}
            />
          </Form.Item>
        )}

        <Form.Item
          name="deviceTimeout"
          rules={[
            {
              required: true,
            },
          ]}
          label={
            <div>
              <span
                style={{
                  marginRight: '6px',
                }}
              >
                {t('$设备超时时间$')}
              </span>
              <Tooltip placement="top" title={t('$范围10-1000的整数$')} color={'#fff'}>
                <div
                  style={{
                    display: 'inline-block',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={16} name={'wenhao'} color={'#5A5A68'} />
                </div>
              </Tooltip>
            </div>
          }
        >
          <InputNumber
            placeholder={t('$请输入设备超时时间（10~1000）$')}
            maxLength={4}
            min={10}
            max={1000}
            defaultValue={60}
            addonAfter={'min'}
            style={{
              width: '100%',
            }}
          />
        </Form.Item>

        <Form.Item
          name="coverPrePlan"
          label={t('$是否覆盖设备之前的升级$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <RadioGroup name="radiogroup" defaultValue={'false'}>
            <Radio value={'true'}>{t('$是$')}</Radio>
            <Radio value={'false'}>{t('$否$')}</Radio>
          </RadioGroup>
        </Form.Item>

        {planStrategyType === 'DYNAMIC' && (
          <Form.Item
            name="onlyForNewUploadVersion"
            label={t('$是否仅对新上报版本的设备生效$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <RadioGroup name="radiogroup" defaultValue={'false'}>
              <Radio value={'true'}>{t('$是$')}</Radio>
              <Radio value={'false'}>{t('$否$')}</Radio>
            </RadioGroup>
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}
export default BatchUpgrade
