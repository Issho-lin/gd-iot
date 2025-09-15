/*
 * @Author:liuyue
 * @Date: 2023-05-16 16:19:58
 * @LastEditors: linqibin
 * @LastEditTime: 2025-07-17 10:38:43
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import { Button, Form, Input, Radio, Select, Tabs, message } from 'antd'
import type { FormInstance } from 'antd'
import { connectList, eventTypeOp, serverTypeOp } from './const'
import { useCallback, useEffect, useState } from 'react'
import styles from './defineModel.module.less'
import DataType from './dataType'
import Parameter from './parameter'
import Extend from './extend'
import { handleCopyValue } from '@/utils/copy'
import { useTranslation } from 'react-i18next'
import PropertySource from './propertySource'

interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  editData?: any
  isView?: boolean
  isCopy?: boolean
  productKey: string | null
  basicData?: any
}
const DefineModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  editData,
  isView,
  isCopy,
  productKey,
  basicData,
}) => {
  const { t } = useTranslation('device')
  const [propertySourceForm] = Form.useForm()
  //入参
  const [inputDataAddShow, setInputDataAddShow] = useState(false)
  const [inputDataValue, setInputDataValue] = useState<any>([])
  //出参
  const [outputDataAddShow, setOutputDataAddShow] = useState(false)
  const [outputDataValue, setOutputDataValue] = useState<any>([])
  const [dataTypeVal, setDataTypeVal] = useState<any>('INT')
  const [dataParamterVal, setDataParamterVal] = useState<any>([])
  const [parameterAddShow, setParameterAddShow] = useState(false)
  const [isShowExtend, setIsShowExtend] = useState(false)

  //原始入参和出参数据
  const [originInputExample, setOriginInputExample] = useState('')
  const [originOutputExample, setOriginOutputExample] = useState('')
  const reset = useCallback(() => {
    form?.resetFields()
    setInputDataValue([])
    setOutputDataValue([])
    setIsShowExtend(false)
    setInputDataAddShow(false)
    setOutputDataAddShow(false)
    form.setFieldsValue({
      dataType: 'INT',
    })
    setDataTypeVal('INT')
    setParameterAddShow(false)
    setDataParamterVal([])
    form.setFieldsValue({
      accessMode: 'R',
    })
    propertySourceForm.resetFields()
  }, [form, propertySourceForm])

  //tab切换
  const [tabKey, setTabKey] = useState('property')
  const onTabChange = useCallback(
    (v: string) => {
      reset()
      setTabKey(v)
    },
    [reset],
  )
  const showDataType = useCallback((type: any, specs: any) => {
    if (['INT', 'FLOAT', 'DOUBLE'].includes(type)) {
      return {
        min: specs?.min,
        max: specs?.max,
        unit: specs?.unit,
        step: specs?.step,
        isOverType: specs?.isOverType,
      }
    }
    if (type === 'BOOL') {
      return {
        zero: specs['0'],
        one: specs['1'],
      }
    }
    if (type === 'ENUM') {
      const spec = Object.entries(specs || {}).map((item: any) => {
        return {
          first: item[0],
          last: item[1],
        }
      })
      return {
        ENUM: spec,
      }
    }
    if (type === 'TEXT') {
      return {
        length: specs?.length,
      }
    }
    if (type === 'STRUCT') {
      return {
        parameter: specs?.map((item: any) => {
          if (item.dataType) {
            return {
              identifier: item.identifier,
              name: item.name,
              dataType: item.dataType.type,
              ...showDataType(item.dataType.type, item.dataType.specs),
            }
          }
          return {
            identifier: item.identifier,
            name: item.name,
          }
        }),
      }
    }
  }, [])
  useEffect(() => {
    if (!visible) {
      reset()
      setTabKey('property')
      setDataTypeVal(undefined)
    } else {
      //编辑或查看回显数据
      if (editData) {
        setTabKey(editData?.type)
        setDataTypeVal(editData?.dataType)
        //basic
        form.setFieldsValue({
          name: editData.name,
          identifier: editData.identifier,
          desc: editData.desc,
          inputExample: editData?.inputExample,
          outputExample: editData?.outputExample,
          enableValidation: editData?.enableValidation,
          overflowPolicy: editData?.overflowPolicy,
          propertySource: editData?.propertySource,
          ruleConfig: editData?.ruleConfig,
        })
        setOriginInputExample(editData?.inputExample)
        setOriginOutputExample(editData?.outputExample)

        //属性
        if (editData?.type === 'property') {
          //扩展
          //判断editData?.ext是否是空对象
          if (
            editData?.ext &&
            Object.keys(editData?.ext).length !== 0 &&
            editData?.ext.constructor === Object
          ) {
            setIsShowExtend(true)

            // eslint-disable-next-line max-depth
            if (connectList.includes(basicData?.productConnectType)) {
              //把V每一项key 加上'ext-'前缀
              const extV = Object.entries(editData?.ext).reduce((p: any, c: any) => {
                p[`ext-${c[0]}`] = c[1]
                return p
              }, {})
              form.setFieldsValue({
                ...extV,
              })
            } else {
              form.setFieldsValue({
                'ext-Json': JSON.stringify(editData?.ext, null, 4),
              })
            }
          }

          //数值类型
          let v: any = undefined
          if (editData?.dataType !== 'ARRAY') {
            v = showDataType(editData?.dataType, editData?.specs)
            form.setFieldsValue({
              dataType: editData?.dataType,
              accessMode: editData?.accessMode,
              ...v,
            })
          } else {
            v = showDataType(editData?.dataSubType, editData?.specs)
            //把V每一项key 加上'array-'前缀
            const arrayV = Object.entries(v).reduce((p: any, c: any) => {
              p[`array-${c[0]}`] = c[1]
              return p
            }, {})
            form.setFieldsValue({
              dataType: editData?.dataType,
              ...arrayV,
              'array-dataType': editData?.dataSubType,
              accessMode: editData?.accessMode,
            })
          }
          if (editData?.dataType === 'STRUCT' || editData?.dataSubType === 'STRUCT') {
            //回显参数
            setDataParamterVal(v?.parameter)
          }
          return
        }

        //服务和事件
        const inData = editData.inputData?.map((item: any) => {
          let v: any = undefined
          if (item?.dataType?.type !== 'ARRAY') {
            v = showDataType(item?.dataType?.type, item?.dataType?.specs)
            return {
              identifier: item?.identifier,
              name: item?.name,
              dataType: item?.dataType?.type,
              ...v,
            }
          } else {
            v = showDataType(item?.dataType?.subType, item?.dataType?.specs)
            const arrayV = Object.entries(v).reduce((p: any, c: any) => {
              p[`inputData-array-${c[0]}`] = c[1]
              return p
            }, {})
            return {
              identifier: item?.identifier,
              name: item?.name,
              dataType: item?.dataType?.type,
              ...arrayV,
              'inputData-array-dataType': item?.dataType?.subType,
            }
          }
        })
        const outData = editData.outputData?.map((item: any) => {
          let v: any = undefined
          if (item?.dataType?.type !== 'ARRAY') {
            v = showDataType(item?.dataType?.type, item?.dataType?.specs)
            return {
              identifier: item?.identifier,
              name: item?.name,
              dataType: item?.dataType?.type,
              ...v,
            }
          } else {
            v = showDataType(item?.dataType?.subType, item?.dataType?.specs)
            const arrayV = Object.entries(v).reduce((p: any, c: any) => {
              p[`outputData-array-${c[0]}`] = c[1]
              return p
            }, {})
            return {
              identifier: item?.identifier,
              name: item?.name,
              dataType: item?.dataType?.type,
              ...arrayV,
              'outputData-array-dataType': item?.dataType?.subType,
            }
          }
        })
        if (editData?.type === 'service') {
          form.setFieldsValue({
            callType: editData.callType,
            inputData: inData,
            outputData: outData,
          })
        }
        if (editData?.type === 'event') {
          form.setFieldsValue({
            eventType: editData.eventType,
            outputData: outData,
          })
        }
        setInputDataAddShow(false)
        setOutputDataAddShow(false)
        setInputDataValue(inData)
        setOutputDataValue(outData)
        return
      }

      //新增重置
      form.setFieldsValue({
        dataType: 'INT',
      })
      setDataTypeVal('INT')
      form.setFieldsValue({
        accessMode: 'R',
      })
      setParameterAddShow(false)
      setDataParamterVal([])
    }
  }, [basicData?.productConnectType, editData, form, reset, showDataType, visible])
  const handleDataType = useCallback((value: any) => {
    const {
      dataType,
      zero,
      one,
      ENUM,
      min,
      max,
      unit,
      step,
      isOverType,
      length,
      parameter,
      enableValidation,
      overflowPolicy,
    } = value
    if (['INT', 'FLOAT', 'DOUBLE'].includes(dataType)) {
      return {
        dataType: {
          type: dataType,
          specs: {
            min,
            max,
            step,
            unit,
            isOverType,
          },
          enableValidation,
          overflowPolicy,
        },
      }
    }
    if (dataType === 'BOOL') {
      return {
        dataType: {
          type: 'BOOL',
          specs: {
            0: zero,
            1: one,
          },
          enableValidation,
        },
      }
    }
    if (dataType === 'RAW') {
      return {
        dataType: {
          type: 'RAW',
          specs: {},
          enableValidation,
        },
      }
    }
    if (dataType === 'DATE') {
      return {
        dataType: {
          type: 'DATE',
          specs: {},
          enableValidation,
        },
      }
    }
    if (dataType === 'ENUM') {
      const specs = ENUM?.reduce(
        (
          p: Record<string, any>,
          c: {
            first: string | number
            last: any
          },
        ) => {
          p[c.first] = c.last
          return p
        },
        {},
      )
      return {
        dataType: {
          type: 'ENUM',
          specs: specs || {},
          enableValidation,
        },
      }
    }
    if (dataType === 'TEXT') {
      return {
        dataType: {
          type: 'TEXT',
          specs: {
            length,
          },
          enableValidation,
        },
      }
    }
    if (dataType === 'STRUCT') {
      return {
        dataType: {
          type: 'STRUCT',
          specs: parameter?.map((item: any) => {
            return {
              identifier: item.identifier,
              name: item.name,
              ...handleDataType(item),
            }
          }),
          enableValidation,
        },
      }
    }
    if (dataType === 'ARRAY') {
      //过滤出key包含'array-'的数据
      const arrayData = Object.entries(value).reduce((p: any, c: any) => {
        if (c[0]?.includes('array-')) {
          let k = c[0]?.split('-')
          //取最后一项 前面前缀可能为array- 或inputdata-array-
          k = k[k?.length - 1]
          p[k] = c[1]
        }
        return p
      }, {})
      console.log(arrayData, value, 'arrayData----')
      const subType: any = handleDataType(arrayData)?.dataType.type
      const specs: any = handleDataType(arrayData)?.dataType.specs
      return {
        dataType: {
          type: 'ARRAY',
          subType: subType,
          specs: specs,
          enableValidation,
          ...(overflowPolicy !== undefined ? { overflowPolicy } : {}),
        },
      }
    }
  }, [])
  const isJSON = useCallback((str: any) => {
    try {
      const toObj = JSON.parse(str) // json字符串转对象
      //判断条件 1. 排除null可能性 2. 确保数据是对象或数组
      if (toObj && typeof toObj === 'object') {
        return true
      }
    } catch {}
    return false
  }, [])
  const onFormFinish = useCallback(
    (value: any) => {
      if (inputDataAddShow) {
        message.error(t('$请先保存入参$'))
        return
      }
      if (outputDataAddShow) {
        message.error(t('$请先保存出参$'))
        return
      }
      if (tabKey === 'property' && parameterAddShow) {
        message.error(t('$请先保存参数$'))
        return
      }
      const {
        name,
        identifier,
        desc,
        accessMode,
        callType,
        eventType,
        inputData,
        outputData,
        inputExample,
        outputExample,
      } = value
      const basic = {
        name,
        identifier,
        desc,
        accessMode,
        productKey,
      }
      let param: any = {}
      //属性数据处理
      if (tabKey === 'property') {
        if (
          (value?.dataType === 'STRUCT' && value?.parameter?.length === 0) ||
          (value?.dataType === 'ARRAY' &&
            value['array-dataType'] === 'STRUCT' &&
            value['array-parameter']?.length === 0)
        ) {
          message.error(t('$请先添加参数$'))
          return
        }
        param = {
          ...basic,
          ...handleDataType(value),
          elementType: 'property',
          propertySource: value.propertySource,
          ruleConfig: value.ruleConfig,
        }

        //查询出value里面的key包含'ext-'的数据
        if (connectList.includes(basicData?.productConnectType)) {
          const ext = Object.entries(value).reduce((p: any, c: any) => {
            if (c[0]?.includes('ext-')) {
              let k = c[0]?.split('-')
              k = k[k?.length - 1]
              p[k] = c[1]
            }
            return p
          }, {})
          console.log(ext, 'ext----')
          param.ext = {
            ...ext,
          }
        } else {
          const str = value['ext-Json']
          //判断str是否是json格式字符串
          if (str) {
            if (isJSON(str)) {
              //转为json
              param.ext = JSON.parse(value['ext-Json'])
            } else {
              message.error(t('$扩展字段必须是json格式字符串$'))
              return
            }
          } else {
            param.ext = {}
          }
        }
      }
      //服务数据处理
      if (tabKey === 'service') {
        param = {
          ...basic,
          callType,
          elementType: 'service',
          inputData: inputData?.map((item: any) => {
            return {
              identifier: item.identifier,
              name: item.name,
              ...handleDataType(item),
            }
          }),
          outputData: outputData?.map((item: any) => {
            return {
              identifier: item.identifier,
              name: item.name,
              ...handleDataType(item),
            }
          }),
          inputExample: inputExample === originInputExample ? null : inputExample,
          outputExample: outputExample === originOutputExample ? null : outputExample,
        }
      }
      //事件数据处理
      if (tabKey === 'event') {
        param = {
          ...basic,
          eventType,
          elementType: 'event',
          outputData: outputData?.map((item: any) => {
            return {
              identifier: item.identifier,
              name: item.name,
              ...handleDataType(item),
            }
          }),
          outputExample: outputExample === originOutputExample ? null : outputExample,
        }
      }
      if (editData && editData?.id && !isCopy) {
        param.id = editData?.id
      }
      onFinish?.(param)
    },
    [
      basicData?.productConnectType,
      editData,
      handleDataType,
      inputDataAddShow,
      isCopy,
      isJSON,
      onFinish,
      originInputExample,
      originOutputExample,
      outputDataAddShow,
      parameterAddShow,
      productKey,
      t,
      tabKey,
    ],
  )
  const onIdentifierChange = useCallback(
    (e: any) => {
      //截取出英文和数字
      const reg = /[a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        identifier: newValue,
      })
    },
    [form],
  )
  const onNameChange = useCallback(
    (e: any) => {
      //截取出中文、英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        name: newValue,
      })
    },
    [form],
  )

  //复制功能
  const onCopy = useCallback(
    (v: string) => {
      handleCopyValue(v)
        .then(() => {
          message.success(t('$复制成功$'))
        })
        .catch(() => {
          message.success(t('$复制失败，请手动复制$'))
        })
    },
    [t],
  )
  return (
    <Modal
      open={visible}
      onCancel={() => {
        onCancel?.()
        reset()
      }}
      width={760}
      title={
        (isCopy ? t('$复制$') : isView ? t('$查看$') : !!editData ? t('$编辑$') : t('$新增$')) +
        t('$物模型功能$')
      }
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '20px 100px 0px',
      }}
      footer={
        isView ? (
          <Button
            key="back"
            type="default"
            onClick={() => {
              onCancel?.()
              reset()
            }}
          >
            {' '}
            {t('$关闭$')}
          </Button>
        ) : (
          <div>
            <Button
              type="default"
              onClick={() => {
                onCancel?.()
                reset()
              }}
            >
              {' '}
              {t('$取消$')}
            </Button>
            <Button type="primary" onClick={() => form.submit()}>
              {t('$确定$')}
            </Button>
          </div>
        )
      }
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical" disabled={isView}>
        <Tabs className={styles.tabs} onChange={onTabChange} activeKey={tabKey}>
          <Tabs.TabPane tab={t('$定义属性$')} key={'property'} disabled={editData}>
            {tabKey === 'property' && (
              <>
                <Form.Item
                  name="name"
                  label={t('$属性名称$')}
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Input
                    placeholder={t('$请输入属性名称(支持中英文和数字及-（）/ . #)$')}
                    maxLength={30}
                    onBlur={onNameChange}
                  />
                </Form.Item>
                <Form.Item
                  name="identifier"
                  label={t('$属性标识符$')}
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Input
                    placeholder={t('$请输入属性标识符(仅支持英文和数字)$')}
                    disabled={!!editData && !isCopy}
                    maxLength={30}
                    onBlur={onIdentifierChange}
                  />
                </Form.Item>

                <Form.Item
                  name="accessMode"
                  label={t('$属性类型$')}
                  rules={[
                    {
                      required: true,
                      message: t('$请选择属性类型$'),
                    },
                  ]}
                >
                  <Radio.Group defaultValue={'R'}>
                    <Radio value={'R'}>{t('$只读$')}</Radio>
                    <Radio value={'RW'}>{t('$读写$')}</Radio>
                  </Radio.Group>
                </Form.Item>

                <DataType
                  form={form}
                  dataTypeVal={dataTypeVal}
                  isView={isView}
                  visible={visible}
                  dataParamterVal={dataParamterVal}
                  parameterAddShow={parameterAddShow}
                  setParameterAddShow={setParameterAddShow}
                  isProperty={true}
                />

                <PropertySource
                  form={form}
                  productKey={productKey}
                  form2={propertySourceForm}
                  isView={isView}
                  curidentifier={editData?.identifier}
                />

                <Form.Item name="desc" label={t('$说明$')}>
                  <Input.TextArea placeholder={t('$请输入属性说明$')} rows={3} maxLength={100} />
                </Form.Item>

                <Button
                  onClick={() => setIsShowExtend((p) => !p)}
                  type="primary"
                  style={{
                    marginBottom: isShowExtend ? 18 : 0,
                  }}
                >
                  {!isShowExtend ? t('$新增$') : t('$移除$')}
                  {t('$拓展字段$')}
                </Button>
                {isShowExtend && (
                  <>
                    <Extend
                      code={basicData?.productConnectType}
                      form={form}
                      editData={editData}
                      visible={visible}
                    />
                  </>
                )}
              </>
            )}
          </Tabs.TabPane>

          <Tabs.TabPane tab={t('$定义服务$')} key={'service'} disabled={editData}>
            {tabKey === 'service' && (
              <>
                <Form.Item
                  name="name"
                  label={t('$服务名称$')}
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Input
                    placeholder={t('$请输入服务名称(支持中英文和数字及-（）/ . #)$')}
                    maxLength={30}
                    onBlur={onNameChange}
                  />
                </Form.Item>
                <Form.Item
                  name="identifier"
                  label={t('$服务标识符$')}
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Input
                    placeholder={t('$请输入服务标识符(仅支持英文和数字)$')}
                    disabled={!!editData && !isCopy}
                    maxLength={30}
                    onBlur={onIdentifierChange}
                  />
                </Form.Item>
                <Form.Item
                  name="callType"
                  label={t('$服务类型$')}
                  rules={[
                    {
                      required: true,
                      message: t('$请选择服务类型$'),
                    },
                  ]}
                >
                  <Select
                    placeholder={t('$请选择服务类型$')}
                    options={serverTypeOp}
                    allowClear
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>

                <Parameter
                  form={form}
                  inputDataAddShow={inputDataAddShow}
                  setInputDataAddShow={setInputDataAddShow}
                  outputDataAddShow={outputDataAddShow}
                  setOutputDataAddShow={setOutputDataAddShow}
                  inputDataValue={inputDataValue}
                  outputDataValue={outputDataValue}
                  visible={visible}
                  isView={isView}
                  typeName={t('$服务$')}
                />

                {(isView || !!editData) && (
                  <>
                    <Form.Item
                      name="inputExample"
                      label={
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            width: '100%',
                          }}
                        >
                          <div>{t('$服务入参示例$')}</div>
                          <div
                            style={{
                              color: '#2f73e6',
                              cursor: 'pointer',
                            }}
                            onClick={() => onCopy(form.getFieldValue('inputExample'))}
                          >
                            {t('$复制$')}
                          </div>
                        </div>
                      }
                    >
                      <Input.TextArea placeholder={t('$请输入服务入参示例$')} rows={3} />
                    </Form.Item>
                    <Form.Item
                      name="outputExample"
                      label={
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            width: '100%',
                          }}
                        >
                          <div>{t('$服务出参示例$')}</div>
                          <div
                            style={{
                              color: '#2f73e6',
                              cursor: 'pointer',
                            }}
                            onClick={() => onCopy(form.getFieldValue('outputExample'))}
                          >
                            {t('$复制$')}
                          </div>
                        </div>
                      }
                    >
                      <Input.TextArea placeholder={t('$请输入服务出参示例$')} rows={3} />
                    </Form.Item>
                  </>
                )}

                <Form.Item name="desc" label={t('$说明$')}>
                  <Input.TextArea placeholder={t('$请输入服务说明$')} rows={3} maxLength={100} />
                </Form.Item>
              </>
            )}
          </Tabs.TabPane>

          <Tabs.TabPane tab={t('$定义事件$')} key={'event'} disabled={editData}>
            {tabKey === 'event' && (
              <>
                <Form.Item
                  name="name"
                  label={t('$事件名称$')}
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Input
                    placeholder={t('$请输入事件名称(支持中英文和数字及-（）/ . #)$')}
                    maxLength={30}
                    onBlur={onNameChange}
                  />
                </Form.Item>
                <Form.Item
                  name="identifier"
                  label={t('$事件标识符$')}
                  rules={[
                    {
                      required: true,
                    },
                  ]}
                >
                  <Input
                    placeholder={t('$请输入事件标识符(仅支持英文和数字)$')}
                    disabled={!!editData && !isCopy}
                    maxLength={30}
                    onBlur={onIdentifierChange}
                  />
                </Form.Item>
                <Form.Item
                  name="eventType"
                  label={t('$事件类型$')}
                  rules={[
                    {
                      required: true,
                      message: t('$请选择事件类型$'),
                    },
                  ]}
                >
                  <Select
                    placeholder={t('$请选择事件类型$')}
                    options={eventTypeOp}
                    allowClear
                    showSearch
                    optionFilterProp="label"
                  />
                </Form.Item>

                <Parameter
                  form={form}
                  isOnlyOutput={true}
                  inputDataAddShow={inputDataAddShow}
                  setInputDataAddShow={setInputDataAddShow}
                  outputDataAddShow={outputDataAddShow}
                  setOutputDataAddShow={setOutputDataAddShow}
                  inputDataValue={inputDataValue}
                  outputDataValue={outputDataValue}
                  visible={visible}
                  isView={isView}
                  typeName={t('$事件$')}
                />

                {(isView || !!editData) && (
                  <Form.Item
                    name="outputExample"
                    label={
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          width: '100%',
                        }}
                      >
                        <div>{t('$事件出参示例$')}</div>
                        <div
                          style={{
                            color: '#2f73e6',
                            cursor: 'pointer',
                          }}
                          onClick={() => onCopy(form.getFieldValue('outputExample'))}
                        >
                          {t('$复制$')}
                        </div>
                      </div>
                    }
                  >
                    <Input.TextArea placeholder={t('$请输入事件出参示例$')} rows={3} />
                  </Form.Item>
                )}

                <Form.Item name="desc" label={t('$说明$')}>
                  <Input.TextArea placeholder={t('$请输入事件说明$')} rows={3} maxLength={100} />
                </Form.Item>
              </>
            )}
          </Tabs.TabPane>
        </Tabs>
      </Form>
    </Modal>
  )
}
export default DefineModal
