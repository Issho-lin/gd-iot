/*
 * @Author: linqibin
 * @Date: 2023-05-15 18:34:12
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-09 15:16:13
 * @Description: 新增/编辑告警配置
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Select, Cascader, Radio, Space, InputNumber } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import {
  AlarmLevelOpt,
  AlarmStatus,
  AlarmStatusOpt,
  AlarmTriggerType,
  AlarmTriggerTypeOpt,
} from '@/constans/alarm'
import { ConditionType, TimeRangeType } from '@/constans/engine'
import { DataType } from '@/constans/model'
import { useDevice, useElement } from '@hooks'
import type { CommonApi } from '@api'
import TimeRange, { validator } from '../components/TimeRange'
import SpecsFormItem from '../components/SpecsFormItem'
import { reconcileElement } from '../components/utils'
import styles from './add.module.less'
import { RegExps } from '@/utils/regexp'
import useProject from '@/hooks/useProject'
import { getConditionSymbolOptions } from '../components/const'
import { generateObjToOptions } from '@/utils/tools'
import { recoverStrategyOp, recoverValuePlaceholderMap } from './const'
import ModelSelect from '@/components/select/model'
import { useTranslation } from 'react-i18next'
const RadioGroup = Radio.Group
interface IP {
  id?: number
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onSubmit: (value: any) => void
  productList?: Options[]
  confirmLoading: boolean
  isView?: boolean
  strategy?: string
}
export const AddAlarmConfig: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onSubmit,
  productList,
  id,
  confirmLoading,
  isView,
}) => {
  const { t } = useTranslation('engine')
  // 关闭弹窗重置表单
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    }
  }, [form, visible])
  // 表单提交
  const onFinish = (value: any) => {
    const productName = productList?.find((item) => item.value === value.productKey)?.label
    onSubmit({
      ...value,
      id,
      productName,
    })
  }
  return (
    <Modal
      open={visible}
      title={`${isView ? t('$查看$') : id ? t('$编辑$') : t('$新增$')}${t('$告警配置$')}`}
      onCancel={onCancel}
      width={800}
      onOk={() => form.submit()}
      confirmLoading={confirmLoading}
    >
      <Form
        form={form}
        labelCol={{
          span: 6,
        }}
        wrapperCol={{
          span: 15,
        }}
        onFinish={onFinish}
        disabled={isView}
      >
        <Form.Item
          label={t('$告警配置名称$')}
          name="configName"
          rules={[
            {
              required: true,
            },
            {
              pattern: RegExps.cnEnNum,
              message: t('$仅支持中英文、数字$'),
            },
          ]}
        >
          <Input maxLength={30} placeholder={t('$请输入告警配置名称$')} />
        </Form.Item>
        <Form.Item
          label={t('$产品$')}
          name="productName"
          style={{
            display: !!id ? 'block' : 'none',
          }}
        >
          <Input disabled={!!id} />
        </Form.Item>
        <Form.Item
          label={t('$产品$')}
          name="productKey"
          style={{
            display: !!id ? 'none' : 'block',
          }}
        >
          <ModelSelect disabled={!!id} />
        </Form.Item>
        <Form.Item label={t('$说明$')} name="configDesc">
          <Input.TextArea rows={6} maxLength={100} placeholder={t('$请填写说明$')} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
export const AddAlarmRules: React.FC<IP> = ({
  visible,
  form,
  onCancel,
  onSubmit,
  productList,
  id,
  confirmLoading,
  isView,
  strategy,
}) => {
  const { t } = useTranslation('engine')
  // 对比策略
  const [operator, setOperator] = useState<string>()
  // 根据产品获取设备
  const { mutate, deviceList, setDeviceList } = useDevice(['deviceList'])
  // 根据产品获取元素
  const {
    mutate: getThingElement,
    propertyList,
    setPropertyList,
    eventList,
  } = useElement(['thingElement'])
  // 选择产品
  const onChangeProduct = (v: string) => {
    const projectCode = form.getFieldValue('projectCode')
    mutate({
      productKey: v,
      projectCode,
    })
    getThingElement({
      productKey: v,
    })
    form.setFieldsValue({
      did: undefined,
      propertyIdentifier: undefined,
      operator: undefined,
      value: undefined,
    })
    setOperator(undefined)
  }
  // 项目列表
  const { data: projectList } = useProject(['projectList'])
  // 选择项目
  const onChangeProject = (_v: string, opt: Options<string>) => {
    const productKey = form.getFieldValue('productKey')
    mutate({
      productKey,
      projectCode: opt?.extra,
    })
    form.setFieldsValue({
      did: undefined,
    })
  }

  // 属性数据类型
  const [dataType, setDataType] = useState<DataType>()
  const [identifierName, setIdentifierName] = useState<string>()
  const [limitProps, setLimitProps] = useState<any>()
  // 选择属性
  const onChangeProperty = (_v: string[], opt: Options<CommonApi.ElPropertyType>[]) => {
    setIdentifierName(opt.map((item) => item.label).join('/'))
    form.setFieldsValue({
      operator: undefined,
      value: undefined,
    })
    setOperator(undefined)
    const curItem = opt[opt.length - 1]
    const { extra } = curItem as any
    if (!extra) {
      return
    }
    const data = extra.dataType ?? extra
    setDataType(data.type?.toUpperCase())
    if (!Array.isArray(data.specs)) {
      setLimitProps(data.specs)
    }
  }
  // 选择事件
  const onChangeEvent = (_v: string[], opt: Options<CommonApi.ElEventType>[]) => {
    setIdentifierName(opt.map((item) => item.label).join('/'))
    form.setFieldsValue({
      operator: undefined,
      value: undefined,
    })
    setOperator(undefined)
    const curItem = opt[opt.length - 1]
    const { extra } = curItem as any
    if (!extra) {
      return
    }
    const data = extra.dataType ?? extra
    setDataType(data.type?.toUpperCase())
    if (!Array.isArray(data.specs)) {
      setLimitProps(data.specs)
    }
  }
  // 告警配置中已配置的产品
  const [defaultProductKey, setDefaultProductKey] = useState<string>()
  // 告警触发类型
  const [alarmTriggerType, setAlarmTriggerType] = useState<`${AlarmTriggerType}`>()
  // 启用规则
  const [alarmStatus, setAlarmStatus] = useState<`${AlarmStatus}`>()
  const cascaderEventList = useMemo(() => {
    // 过滤掉不支持的数据类型
    const noSupportType = [
      DataType.RAW,
      DataType.TEXT,
      DataType.STRUCT,
      DataType.ARRAY,
      DataType.DATE,
    ]
    return eventList.map((item) => ({
      ...item,
      children: item.extra?.outputData
        ?.filter((i) => !noSupportType.includes(i?.dataType?.type))
        ?.map((o) => ({
          label: o.name,
          value: o.identifier,
          extra: o.dataType,
        })),
    }))
  }, [eventList])

  //告警恢复相关
  const [recoverStrategy, setRecoverStrategy] = useState() //对比策略
  const [value, setValue] = useState<string>() //对比值
  const [recoverRule, setRecoverRule] = useState<string>('DEFAULT')
  const onFieldsChange = (changedFields: any[], allFields: any[]) => {
    console.log(changedFields, allFields)
    if (changedFields?.[0].name?.[0] === 'value') {
      setValue(changedFields?.[0]?.value)
    }
    if (changedFields?.[0].name?.[0] === 'recoverStrategy') {
      setRecoverStrategy(changedFields?.[0]?.value)
    }
    if (changedFields?.[0].name?.[0] === 'recoverRule') {
      setRecoverRule(changedFields?.[0]?.value)
    }
    if (
      changedFields?.[0].name?.[0] === 'alarmTriggerType' &&
      changedFields?.[0]?.value === AlarmTriggerType.STATUS_TRIGGER
    ) {
      form.setFieldValue('recoverRule', 'DEFAULT')
      setRecoverRule('DEFAULT')
    }
  }
  const onRecoverValueValidator = (_: any, _value: string) => {
    if (_value === '' || _value === undefined)
      return Promise.reject(new Error(t('$请输入告警恢复值$')))
    if (!value) {
      return Promise.resolve()
    } else {
      if (operator === '>') {
        if (_value > value) {
          return Promise.reject(new Error(t('$需小于等于告警阈值$')))
        }
      }
      if (operator === '>=') {
        if (_value >= value) {
          return Promise.reject(new Error(t('$需小于告警阈值$')))
        }
      }
      if (operator === '<') {
        if (_value < value) {
          return Promise.reject(new Error(t('$需大于等于告警阈值$')))
        }
      }
      if (operator === '<=') {
        if (_value <= value) {
          return Promise.reject(new Error(t('$需大于告警阈值$')))
        }
      }
    }
    return Promise.resolve()
  }
  const onRecoverValueMaxValidator = (_: any, _value: string) => {
    if (_value === '' || _value === undefined)
      return Promise.reject(new Error(t('$请输入告警上限恢复值$')))
    if (!value) {
      return Promise.resolve()
    } else {
      if (operator === 'between') {
        const vMax = value?.split(',')?.[1]
        if (_value <= vMax) {
          return Promise.reject(new Error(t('$需大于告警上限阈值$')))
        }
      }
    }
    return Promise.resolve()
  }
  const onRecoverValueMinValidator = (_: any, _value: string) => {
    if (_value === '' || _value === undefined)
      return Promise.reject(new Error(t('$请输入告警上限恢复值$')))
    if (!value) {
      return Promise.resolve()
    } else {
      if (operator === 'between') {
        const vMin = value?.split(',')?.[0]
        if (_value >= vMin) {
          return Promise.reject(new Error(t('$需小于告警下限阈值$')))
        }
      }
    }
    return Promise.resolve()
  }

  // 关闭弹窗重置表单
  useEffect(() => {
    if (!visible) {
      form.resetFields()
      setDeviceList([])
      setPropertyList([])
      setDataType(undefined)
      setLimitProps(undefined)
      setDefaultProductKey(undefined)
      setAlarmTriggerType(undefined)
      setOperator(undefined)
      setRecoverStrategy(undefined)
      setValue(undefined)
    }
  }, [form, setDeviceList, setPropertyList, visible])

  // 编辑时打开弹窗默认值处理
  useEffect(() => {
    if (visible) {
      const _alarmStatus = form.getFieldValue('alarmStatus')
      setAlarmStatus(_alarmStatus)
      const triggerType = form.getFieldValue('alarmTriggerType')
      setAlarmTriggerType(triggerType)
      const _operator = form.getFieldValue('operator')
      setOperator(_operator)
      const productKey = form.getFieldValue('productKey')
      const projectCode = form.getFieldValue('projectCode')
      console.log(productKey)
      if (!productKey) {
        return
      }
      setDefaultProductKey(productKey)
      // 编辑时根据productKey的默认值重新获取设备和属性元素
      mutate({
        productKey,
        projectCode,
      })
      getThingElement({
        productKey,
      })
    }
  }, [form, getThingElement, mutate, visible])
  useEffect(() => {
    // 编辑时触发
    if (visible && id) {
      const triggerType = form.getFieldValue('alarmTriggerType')
      if (triggerType === AlarmTriggerType.PROPERTY_TRIGGER) {
        //属性
        const identifier = form.getFieldValue('propertyIdentifier')
        const current = reconcileElement(identifier, propertyList)
        setDataType(current.dataType)
        setLimitProps(current.limitProps)
        setIdentifierName(form.getFieldValue('identifierName'))
        console.log(current, t('$获取默认属性元素对应的数据类型和值的限定属性$'))
      } else if (triggerType === AlarmTriggerType.EVENT_TRIGGER) {
        //事件
        const identifier = form.getFieldValue('eventIdentifier')
        const current = reconcileElement(identifier, cascaderEventList)
        console.log(current)
        setDataType(current.dataType)
        setLimitProps(current.limitProps)
        setIdentifierName(form.getFieldValue('identifierName'))
        console.log(current, t('$获取默认事件元素对应的数据类型和值的限定属性$'))
      }
      setRecoverStrategy(form.getFieldValue('recoverStrategy'))
      setValue(form.getFieldValue('value'))
      setRecoverRule(form.getFieldValue('recoverRule'))
    }
  }, [form, propertyList, visible, id, cascaderEventList])
  useEffect(() => {
    // 新增时触发
    if (visible && !id) {
      form.setFieldValue('recoverRule', 'DEFAULT')
      setRecoverRule('DEFAULT')
    }
  }, [form, propertyList, visible, id, cascaderEventList])

  // 表单提交
  const onFinish = (values: any) => {
    const deviceNumber = deviceList.find((item) => item.value === values.did)?.extra
    const productName = productList?.find((item) => item.value === values.productKey)?.label
    const projectName = projectList?.find((item) => item.extra === values.projectCode)?.label
    const valueOpt = generateObjToOptions(limitProps ?? {})
    console.log(valueOpt, limitProps)
    let recoverValues = values.recoverValue
    if (operator === 'between' && recoverStrategy === 'REALTIME') {
      recoverValues = values['recoverValue-min'] + ',' + values['recoverValue-max']
    }
    onSubmit?.({
      ...values,
      alarmStrategy: strategy,
      id,
      //   @todo: 下拉框选择的valueName处理
      valueName:
        dataType === DataType.BOOL || dataType === DataType.ENUM
          ? valueOpt.find((item) => item.value === values.value)?.label ?? values.value
          : values.value,
      identifierName:
        alarmTriggerType === AlarmTriggerType.STATUS_TRIGGER ? undefined : identifierName,
      deviceNumber,
      productName,
      projectName,
      propertyIdentifier:
        alarmTriggerType === AlarmTriggerType.PROPERTY_TRIGGER
          ? values.propertyIdentifier?.join('.')
          : alarmTriggerType === AlarmTriggerType.EVENT_TRIGGER
          ? values.eventIdentifier?.join(',')
          : undefined,
      eventIdentifier: undefined,
      conditions: values.conditions?.map((item: any) => ({
        type: ConditionType.TIME_RANGE,
        timeRange: item.timeRange,
      })),
      recoverValue: recoverValues,
      'recoverValue-min': undefined,
      'recoverValue-max': undefined,
    })
  }
  const ConditionSymbolOpts = useMemo(() => {
    return getConditionSymbolOptions(dataType)
  }, [dataType])
  useEffect(() => {
    console.log(eventList, 'eventList')
  }, [eventList])

  // 属性下拉选择
  const propertyOpt = useMemo(() => {
    if (!propertyList) {
      return []
    }
    // 过滤掉不支持的数据类型
    const noSupportType = [
      DataType.RAW,
      DataType.TEXT,
      DataType.STRUCT,
      DataType.ARRAY,
      DataType.DATE,
    ]
    return propertyList.filter((item: any) => !noSupportType.includes(item.extra?.dataType?.type))
  }, [propertyList])
  return (
    <Modal
      open={visible}
      width={800}
      title={`${isView ? t('$查看$') : id ? t('$编辑$') : t('$定义$')}${t('$告警规则$')}`}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={confirmLoading}
    >
      <Form
        form={form}
        labelCol={{
          span: 6,
        }}
        wrapperCol={{
          span: 16,
        }}
        onFinish={onFinish}
        disabled={isView}
        onFieldsChange={onFieldsChange}
      >
        <Form.Item
          label={t('$告警规则名称$')}
          name="alarmName"
          rules={[
            {
              required: true,
            },
            {
              pattern: RegExps.cnEnNum,
              message: t('$仅支持中英文、数字$'),
            },
          ]}
        >
          <Input maxLength={30} placeholder={t('$请输入告警规则名称$')} />
        </Form.Item>
        <Form.Item
          label={t('$告警等级$')}
          name="alarmLevel"
          rules={[
            {
              required: true,
              message: t('$请选择告警等级$'),
            },
          ]}
        >
          <Select
            options={AlarmLevelOpt}
            placeholder={t('$请选择告警等级$')}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        <Form.Item
          label={t('$产品$')}
          name="productKey"
          rules={[
            {
              required: true,
              message: t('$请选择产品$'),
            },
          ]}
          style={{
            display: !!id || !!defaultProductKey ? 'none' : 'block',
          }}
        >
          <ModelSelect disabled={!!id || !!defaultProductKey} onChange={onChangeProduct} />
        </Form.Item>
        <Form.Item
          label={t('$产品$')}
          name="productName"
          style={{
            display: !!id || !!defaultProductKey ? 'block' : 'none',
          }}
        >
          <Input disabled={!!id || !!defaultProductKey} />
        </Form.Item>
        <Form.Item label={t('$项目$')} name="projectCode">
          <Select
            options={projectList}
            placeholder={t('$请选择项目$')}
            onChange={onChangeProject as any}
            fieldNames={{
              value: 'extra',
            }}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        <Form.Item label={t('$设备$')} name="did">
          <Select
            options={deviceList}
            placeholder={t('$请选择设备$')}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        <Form.Item
          label={t('$告警触发$')}
          name="alarmTriggerType"
          rules={[
            {
              required: true,
              message: t('$请选择告警触发类型$'),
            },
          ]}
        >
          <Select
            options={AlarmTriggerTypeOpt}
            placeholder={t('$请选择告警触发类型$')}
            onChange={setAlarmTriggerType}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        {alarmTriggerType === AlarmTriggerType.PROPERTY_TRIGGER && (
          <>
            <Form.Item
              label={t('$属性$')}
              name="propertyIdentifier"
              rules={[
                {
                  required: true,
                  message: t('$请选择属性$'),
                },
              ]}
            >
              <Cascader
                options={propertyOpt}
                onChange={onChangeProperty as any}
                allowClear={false}
                placeholder={t('$请选择属性$')}
              />
            </Form.Item>
            <Form.Item
              label={t('$对比策略$')}
              name="operator"
              rules={[
                {
                  required: true,
                  message: t('$请选择对比策略$'),
                },
              ]}
            >
              <Select
                options={ConditionSymbolOpts}
                placeholder={t('$请选择对比策略$')}
                onChange={(v) => {
                  setOperator(v)
                  form.setFieldValue('value', undefined)
                  form.setFieldValue('recoverStrategy', undefined)
                  form?.setFieldValue('recoverValue', undefined)
                  form?.setFieldValue('recoverValue-min', undefined)
                  form?.setFieldValue('recoverValue-max', undefined)
                  setValue(undefined)
                  setRecoverStrategy(undefined)
                }}
                allowClear
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
            <SpecsFormItem
              label={t('$对比值$')}
              name="value"
              dataType={dataType}
              limitProps={limitProps}
              rules={[
                {
                  required: true,
                },
              ]}
              operator={operator}
            />
          </>
        )}
        {alarmTriggerType === AlarmTriggerType.EVENT_TRIGGER && (
          <>
            <Form.Item
              label={t('$事件出参$')}
              name="eventIdentifier"
              rules={[
                {
                  required: true,
                  message: t('$请选择事件$'),
                },
              ]}
            >
              <Cascader
                options={cascaderEventList}
                onChange={onChangeEvent as any}
                placeholder={t('$事件名称/事件出参$')}
                allowClear={false}
              />
            </Form.Item>
            <Form.Item
              label={t('$对比策略$')}
              name="operator"
              rules={[
                {
                  required: true,
                  message: t('$请选择对比策略$'),
                },
              ]}
            >
              <Select
                options={ConditionSymbolOpts}
                placeholder={t('$请选择对比策略$')}
                onChange={(v) => {
                  setOperator(v)
                  form.setFieldValue('value', undefined)
                  form.setFieldValue('recoverStrategy', undefined)
                  form?.setFieldValue('recoverValue', undefined)
                  form?.setFieldValue('recoverValue-min', undefined)
                  form?.setFieldValue('recoverValue-max', undefined)
                  setValue(undefined)
                  setRecoverStrategy(undefined)
                }}
                allowClear
                showSearch
                optionFilterProp="label"
              />
            </Form.Item>
            <SpecsFormItem
              label={t('$对比值$')}
              name="value"
              dataType={dataType}
              limitProps={limitProps}
              rules={[
                {
                  required: true,
                },
              ]}
              operator={operator}
            />
          </>
        )}

        <Form.Item
          label={t('$启用规则$')}
          name="alarmStatus"
          rules={[
            {
              required: true,
              message: t('$请选择启用规则$'),
            },
          ]}
        >
          <Select
            options={AlarmStatusOpt}
            onChange={setAlarmStatus}
            placeholder={t('$请选择启用规则$')}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        </Form.Item>
        {alarmStatus === AlarmStatus.CUSTOMIZE && (
          <Form.List name="conditions" initialValue={[{}]}>
            {(fields, { add, remove }) => {
              return (
                <>
                  {fields.map(({ key, name, ...rest }) => (
                    <Form.Item key={key} label={<span />} colon={false}>
                      <Form.Item
                        {...rest}
                        key={key}
                        name={[name, 'timeRange']}
                        noStyle
                        initialValue={{
                          type: TimeRangeType.WEEK,
                        }}
                        rules={[
                          {
                            validator,
                          },
                        ]}
                      >
                        <TimeRange
                          style={{
                            padding: 16,
                          }}
                        />
                      </Form.Item>
                      {fields.length > 1 && (
                        <Button className={styles.remove} type="link" onClick={() => remove(name)}>
                          {t('$删除$')}
                        </Button>
                      )}
                    </Form.Item>
                  ))}
                  <Form.Item label={<span />} colon={false}>
                    <Button icon="add" type="dashed" dashedPrimary onClick={() => add()}>
                      {t('$新增自定义规则$')}
                    </Button>
                  </Form.Item>
                </>
              )
            }}
          </Form.List>
        )}
        {alarmTriggerType && (
          <Form.Item
            label={t('$告警恢复$')}
            name="recoverRule"
            rules={[
              {
                required: true,
                message: t('$请选择告警恢复$'),
              },
            ]}
          >
            <RadioGroup name="recoverRule">
              <Space>
                <Radio value={'DEFAULT'}>{t('$默认$')}</Radio>
                <Radio
                  value={'CUSTOM'}
                  disabled={alarmTriggerType === AlarmTriggerType.STATUS_TRIGGER || isView}
                >
                  {t('$自定义$')}
                </Radio>
              </Space>
            </RadioGroup>
          </Form.Item>
        )}

        {operator && recoverRule === 'CUSTOM' && (
          <Form.Item
            label={t('$告警恢复策略$')}
            name="recoverStrategy"
            rules={[
              {
                required: true,
                message: t('$请选择告警恢复策略$'),
              },
            ]}
          >
            <Select
              options={
                ['!=', '=']?.includes(operator)
                  ? [
                      {
                        label: t('$统计次数$'),
                        value: 'COUNT_TIMES',
                      },
                    ]
                  : recoverStrategyOp
              }
              placeholder={t('$请选择告警恢复策略$')}
              allowClear
              showSearch
              optionFilterProp="label"
              onChange={() => {
                form?.setFieldValue('recoverValue', undefined)
                form?.setFieldValue('recoverValue-min', undefined)
                form?.setFieldValue('recoverValue-max', undefined)
              }}
            />
          </Form.Item>
        )}

        {operator &&
          recoverRule === 'CUSTOM' &&
          recoverStrategy === 'REALTIME' &&
          operator !== 'between' && (
            <Form.Item
              name="recoverValue"
              label={t('$告警恢复值$')}
              rules={[
                {
                  validator: onRecoverValueValidator,
                },
              ]}
            >
              <InputNumber
                placeholder={recoverValuePlaceholderMap[operator]}
                maxLength={10}
                step={1}
                style={{
                  width: '100%',
                }}
                onChange={(v) => {
                  if (!v) return
                  const xsd = v.toString().split('.')
                  if (xsd.length !== 1 && xsd[1].length > 2) {
                    form.setFieldValue('recoverValue', parseFloat(v?.toString())?.toFixed(2))
                  } else {
                    form.setFieldValue('recoverValue', v)
                  }
                }}
              />
            </Form.Item>
          )}
        {operator &&
          recoverRule === 'CUSTOM' &&
          recoverStrategy === 'REALTIME' &&
          operator === 'between' && (
            <>
              <Form.Item
                name="recoverValue-max"
                label={t('$告警上限恢复值$')}
                rules={[
                  {
                    validator: onRecoverValueMaxValidator,
                  },
                ]}
              >
                <InputNumber
                  placeholder={t('$需大于告警上限阈值$')}
                  maxLength={10}
                  step={1}
                  style={{
                    width: '100%',
                  }}
                  // min={value?.split(',')?.[1]}
                  // precision={2}
                  onChange={(v) => {
                    const min = form.getFieldValue('recoverValue-min')
                    if (!v || !min) return
                    if (v < min) {
                      form.setFieldValue('recoverValue-max', min)
                    } else {
                      const xsd = v.toString().split('.')
                      if (xsd.length !== 1 && xsd[1].length > 2) {
                        form.setFieldValue(
                          'recoverValue-max',
                          parseFloat(v?.toString())?.toFixed(2),
                        )
                      } else {
                        form.setFieldValue('recoverValue-max', v)
                      }
                    }
                  }}
                />
              </Form.Item>
              <Form.Item
                name="recoverValue-min"
                label={t('$告警下限恢复值$')}
                rules={[
                  {
                    validator: onRecoverValueMinValidator,
                  },
                ]}
              >
                <InputNumber
                  placeholder={t('$需小于告警下限阈值$')}
                  maxLength={10}
                  step={1}
                  style={{
                    width: '100%',
                  }}
                  // max={value?.split(',')?.[0]}
                  // precision={2}
                  onChange={(v) => {
                    const max = form.getFieldValue('recoverValue-max')
                    if (!v || !max) return
                    if (v > max) {
                      form.setFieldValue('recoverValue-min', max)
                    } else {
                      const xsd = v.toString().split('.')
                      if (xsd.length !== 1 && xsd[1].length > 2) {
                        form.setFieldValue(
                          'recoverValue-min',
                          parseFloat(v?.toString())?.toFixed(2),
                        )
                      } else {
                        form.setFieldValue('recoverValue-min', v)
                      }
                    }
                  }}
                />
              </Form.Item>
            </>
          )}
        {operator && recoverRule === 'CUSTOM' && recoverStrategy === 'COUNT_TIMES' && (
          <Form.Item
            name="recoverValue"
            label={t('$统计次数$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <InputNumber
              placeholder={t('$输入统计次数$')}
              maxLength={5}
              step={1}
              min={0}
              precision={0}
              style={{
                width: '100%',
              }}
            />
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}
