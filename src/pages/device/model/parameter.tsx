/*
 * @Author:liuyue
 * @Date: 2023-05-16 16:19:58
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-15 10:56:34
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Form, Input, message } from 'antd'
import type { FormInstance } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import styles from './defineModel.module.less'
import './defineModel.module.less'
import DataType from './dataType'
import { PlusOutlined } from '@ant-design/icons'
import cx from 'classnames'
import { useTranslation } from 'react-i18next'
interface IP {
  form: FormInstance
  isOnlyOutput?: boolean
  inputDataAddShow: boolean
  setInputDataAddShow: (value: boolean) => void
  outputDataAddShow: boolean
  setOutputDataAddShow: (value: boolean) => void
  inputDataValue?: any
  outputDataValue?: any
  visible?: boolean
  isView?: boolean
  typeName?: string
}
const Parameter: React.FC<IP> = ({
  form,
  isOnlyOutput,
  inputDataAddShow,
  setInputDataAddShow,
  outputDataAddShow,
  setOutputDataAddShow,
  inputDataValue,
  outputDataValue,
  visible,
  isView,
  typeName,
}) => {
  const { t } = useTranslation('device')
  //入参
  const [inputData, setInputData] = useState<any>([])
  const [isEditInputData, setIsEditInputData] = useState(false)
  const [beforeEditInputName, setBeforeEditInputName] = useState('')
  const [inputParamterVal, setInputParamterVal] = useState<any>([])
  const [inputParameterAddShow, setInputParameterAddShow] = useState(false)

  //出参
  const [outputData, setOutputData] = useState<any>([])
  const [isEditOutputData, setIsEditOutputData] = useState(false)
  const [beforeEditOutputName, setBeforeEditOutputName] = useState('')
  const [outputParamterVal, setOutputParamterVal] = useState<any>([])
  const [outputParameterAddShow, setOutputParameterAddShow] = useState(false)
  useEffect(() => {
    setInputData(inputDataValue)
    setOutputData(outputDataValue)
  }, [inputDataValue, outputDataValue])

  //重置
  useEffect(() => {
    if (!visible) {
      setInputData([])
      setIsEditInputData(false)
      setBeforeEditInputName('')
      setInputDataAddShow(false)
      setOutputData([])
      setIsEditOutputData(false)
      setBeforeEditOutputName('')
      setOutputDataAddShow(false)
    }
  }, [setInputDataAddShow, setOutputDataAddShow, visible])

  //校验名称和标识得唯一性
  const checkUniqueness = useCallback(
    (name: string, identifier: string, data: any[], editName: string) => {
      if (editName) {
        const editIdentifier = data.find((item: any) => item.name === editName)?.identifier
        //编辑
        if (data.some((item: any) => item.name === name && item.name !== editName)) {
          message.warning(t('$名称已存在,请修改！$'))
          return false
        }
        if (
          data.some(
            (item: any) => item.identifier === identifier && item.identifier !== editIdentifier,
          )
        ) {
          message.warning(t('$标识符已存在,请修改！$'))
          return false
        }
      } else {
        //新增
        if (data.some((item: any) => item.name === name)) {
          message.warning(t('$名称已存在,请修改！$'))
          return false
        }
        if (data.some((item: any) => item.identifier === identifier)) {
          message.warning(t('$标识符已存在,请修改！$'))
          return false
        }
      }
      return true
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  //入参
  //打开新增入参
  const openInputDataAdd = useCallback(() => {
    setIsEditInputData(false)
    setInputDataAddShow(true)
    form.setFieldsValue({
      'inputData-dataType': 'INT',
    })
  }, [form, setInputDataAddShow])

  //打开编辑入参
  const editInputData = useCallback(
    (item: any) => {
      console.log(item, 'item')
      setInputDataAddShow(true)
      setIsEditInputData(true)
      setBeforeEditInputName(item.name)
      if (item['inputData-array-parameter']) {
        setInputParamterVal(item['inputData-array-parameter'])
      }
      if (item.parameter) {
        setInputParamterVal(item.parameter)
      }

      //过滤出 item 里 key包含inputData-array-的项
      const arrayKeys = Object.keys(item).filter((i) => i.includes('inputData-array-'))
      const valueObj: any = {}
      arrayKeys.forEach((i) => {
        valueObj[i] = item[i]
      })
      form.setFieldsValue({
        'inputData-name': item.name,
        'inputData-identifier': item.identifier,
        'inputData-dataType': item.dataType,
        'inputData-dataSpec': item.dataSpec,
        'inputData-zero': item.zero,
        'inputData-one': item.one,
        'inputData-ENUM': item.ENUM,
        'inputData-min': item.min,
        'inputData-max': item.max,
        'inputData-unit': item.unit,
        'inputData-step': item.step,
        'inputData-length': item.length,
        'inputData-parameter': item.parameter,
        ...valueObj,
      })
    },
    [form, setInputDataAddShow],
  )

  //删除入参
  const deleteInputData = useCallback(
    (item: { identifier: any }) => {
      setInputData([...inputData.filter((i: any) => i.identifier !== item.identifier)])
    },
    [inputData],
  )

  //取消入参
  const cancelInputData = useCallback(() => {
    setInputDataAddShow(false)
    setIsEditInputData(false)
    setBeforeEditInputName('')

    //获取key
    const InputKeys = Object.keys(form.getFieldsValue()).filter((item) =>
      item.includes('inputData-'),
    )
    //重置form对应的值
    InputKeys.forEach((item) => {
      form.setFieldsValue({
        [item]: undefined,
      })
    })
  }, [form, setInputDataAddShow])

  //点击保存-确认新增或编辑
  const addOrEditInputData = useCallback(() => {
    if (inputParameterAddShow) {
      message.error(t('$请先保存参数$'))
      return
    }
    //获取key
    const InputKeys = Object.keys(form.getFieldsValue()).filter((item) =>
      item.includes('inputData-'),
    )
    form.validateFields(InputKeys).then((values) => {
      if (
        !checkUniqueness(
          form.getFieldValue('inputData-name'),
          form.getFieldValue('inputData-identifier'),
          inputData,
          beforeEditInputName,
        )
      ) {
        return
      }
      if (
        (values['inputData-dataType'] === 'STRUCT' &&
          values['inputData-parameter']?.length === 0) ||
        (values['inputData-dataType'] === 'ARRAY' &&
          values['inputData-array-dataType'] === 'STRUCT' &&
          values['inputData-array-parameter']?.length === 0)
      ) {
        message.error(t('$请先添加参数$'))
        return
      }
      const param = {
        ...values,
        name: values['inputData-name'],
        identifier: values['inputData-identifier'],
        dataType: values['inputData-dataType'],
        dataSpec: values['inputData-dataSpec'],
        zero: values['inputData-zero'],
        one: values['inputData-one'],
        ENUM: values['inputData-ENUM'],
        min: values['inputData-min'],
        max: values['inputData-max'],
        unit: values['inputData-unit'],
        step: values['inputData-step'],
        length: values['inputData-length'],
        parameter: values['inputData-parameter'],
      }
      if (isEditInputData) {
        //编辑替换
        setInputData([
          ...inputData.map((item: any) => {
            if (item.name === beforeEditInputName) {
              return param
            }
            return item
          }),
        ])
      } else {
        //新增增加
        setInputData([...inputData, param])
      }
      cancelInputData()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    beforeEditInputName,
    cancelInputData,
    checkUniqueness,
    form,
    inputData,
    inputParameterAddShow,
    isEditInputData,
  ])
  useEffect(() => {
    form.setFieldsValue({
      inputData: inputData,
    })
  }, [inputData, form])

  //出参
  //打开新增出参
  const openOutputDataAdd = useCallback(() => {
    setIsEditOutputData(false)
    setOutputDataAddShow(true)
    form.setFieldsValue({
      'outputData-dataType': 'INT',
    })
  }, [form, setOutputDataAddShow])

  //打开编辑出参
  const editOutputData = useCallback(
    (item: any) => {
      console.log(item, 'item')
      setOutputDataAddShow(true)
      setIsEditOutputData(true)
      setBeforeEditOutputName(item.name)
      if (item['outputData-array-parameter']) {
        setOutputParamterVal(item['inputData-array-parameter'])
      }
      if (item.parameter) {
        setOutputParamterVal(item.parameter)
      }

      //过滤出 item 里 key包含outputData-array-的项
      const arrayKeys = Object.keys(item).filter((i) => i.includes('outputData-array-'))
      const valueObj: any = {}
      arrayKeys.forEach((i) => {
        valueObj[i] = item[i]
      })
      form.setFieldsValue({
        'outputData-name': item.name,
        'outputData-identifier': item.identifier,
        'outputData-dataType': item.dataType,
        'outputData-dataSpec': item.dataSpec,
        'outputData-zero': item.zero,
        'outputData-one': item.one,
        'outputData-ENUM': item.ENUM,
        'outputData-min': item.min,
        'outputData-max': item.max,
        'outputData-unit': item.unit,
        'outputData-step': item.step,
        'outputData-length': item.length,
        'outputData-parameter': item.parameter,
        ...valueObj,
      })
    },
    [form, setOutputDataAddShow],
  )

  //删除出参
  const deleteOutputData = useCallback(
    (item: { identifier: any }) => {
      setOutputData([...outputData.filter((i: any) => i.identifier !== item.identifier)])
    },
    [outputData],
  )

  //取消出参
  const cancelOutputData = useCallback(() => {
    setOutputDataAddShow(false)
    setIsEditOutputData(false)
    setBeforeEditOutputName('')
    //获取key
    const outputKeys = Object.keys(form.getFieldsValue()).filter((item) =>
      item.includes('outputData-'),
    )
    //重置form对应的值
    outputKeys.forEach((item) => {
      form.setFieldsValue({
        [item]: undefined,
      })
    })
  }, [form, setOutputDataAddShow])

  //保存出参
  const saveOutputData = useCallback(() => {
    if (outputParameterAddShow) {
      message.error(t('$请先保存参数$'))
      return
    }
    //获取key
    const outputKeys = Object.keys(form.getFieldsValue()).filter((item) =>
      item.includes('outputData-'),
    )
    form.validateFields(outputKeys).then((values) => {
      if (
        !checkUniqueness(
          form.getFieldValue('outputData-name'),
          form.getFieldValue('outputData-identifier'),
          outputData,
          beforeEditOutputName,
        )
      ) {
        return
      }
      if (
        (values['outputData-dataType'] === 'STRUCT' &&
          values['outputData-parameter']?.length === 0) ||
        (values['outputData-dataType'] === 'ARRAY' &&
          values['outputData-array-dataType'] === 'STRUCT' &&
          values['outputData-array-parameter']?.length === 0)
      ) {
        message.error(t('$请先添加参数$'))
        return
      }
      const param = {
        ...values,
        name: values['outputData-name'],
        identifier: values['outputData-identifier'],
        dataType: values['outputData-dataType'],
        dataSpec: values['outputData-dataSpec'],
        zero: values['outputData-zero'],
        one: values['outputData-one'],
        ENUM: values['outputData-ENUM'],
        min: values['outputData-min'],
        max: values['outputData-max'],
        unit: values['outputData-unit'],
        step: values['outputData-step'],
        length: values['outputData-length'],
        parameter: values['outputData-parameter'],
      }
      if (isEditOutputData) {
        //编辑替换
        setOutputData([
          ...outputData.map((item: any) => {
            if (item.name === beforeEditOutputName) {
              return param
            }
            return item
          }),
        ])
      } else {
        //新增增加
        setOutputData([...outputData, param])
      }
      cancelOutputData()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    beforeEditOutputName,
    cancelOutputData,
    checkUniqueness,
    form,
    isEditOutputData,
    outputData,
    outputParameterAddShow,
  ])
  useEffect(() => {
    form.setFieldsValue({
      outputData: outputData,
    })
  }, [form, outputData])
  const onIdentifierChange = useCallback(
    (e: any, type: string) => {
      //截取出英文和数字
      const reg = /[a-zA-Z0-9]/g
      const value = e.target.value.match(reg)?.join('') || ''
      const newValue = value.slice(0, 30)
      const op: any = {}
      op[`${type}identifier`] = newValue
      form.setFieldsValue(op)
    },
    [form],
  )
  const onNameChange = useCallback(
    (e: any, type: string) => {
      //截取出中文、英文和数字

      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      const op: any = {}
      op[`${type}name`] = newValue
      form.setFieldsValue(op)
    },
    [form],
  )
  return (
    <div className={styles.parame}>
      {!isOnlyOutput && (
        <Form.Item name="inputData" label="">
          {inputData && inputData.length === 0 && !inputDataAddShow && (
            <Button type="primary" onClick={openInputDataAdd}>
              {typeName}
              {t('$入参$')}
            </Button>
          )}
          {inputData && inputData.length !== 0 && !inputDataAddShow && (
            <div className={cx(styles.list, isView ? styles.disable : '')}>
              <div className={styles.title}>
                {typeName}
                {t('$入参$')}
              </div>
              {inputData.map((item: any, index: number) => {
                return (
                  // eslint-disable-next-line react/no-array-index-key
                  <div className={styles.item} key={index}>
                    <div className={styles.info}>
                      <div className={styles.label}>
                        {typeName}
                        {t('$入参名称$')}
                        {'：'}
                      </div>
                      <div className={styles.name}>{item.name}</div>
                    </div>
                    {!isView && (
                      <div className={styles.operate}>
                        <div className={styles.btn} onClick={() => editInputData(item)}>
                          {t('$编辑$')}
                        </div>
                        <div className={styles.btn} onClick={() => deleteInputData(item)}>
                          {t('$删除$')}
                        </div>
                      </div>
                    )}

                    {isView && (
                      <div className={styles.operate}>
                        <div className={styles.btn} onClick={() => editInputData(item)}>
                          {t('$查看$')}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
              {!isView && (
                <Form.Item>
                  <Button type="dashed" onClick={openInputDataAdd} block icon={<PlusOutlined />} />
                </Form.Item>
              )}
            </div>
          )}
          {inputDataAddShow && (
            <div className={styles.add}>
              <div className={styles.top}>
                <div className={styles.title}>
                  {typeName}
                  {t('$入参$')}
                </div>
                {!isView && (
                  <div className={styles.operate}>
                    <div className={styles.btn} onClick={addOrEditInputData}>
                      {t('$保存$')}
                    </div>
                    <div className={styles.btn} onClick={cancelInputData}>
                      {t('$取消$')}
                    </div>
                  </div>
                )}

                {isView && (
                  <div className={styles.operate}>
                    <div className={styles.btn} onClick={cancelInputData}>
                      {t('$关闭$')}
                    </div>
                  </div>
                )}
              </div>
              <Form.Item
                name="inputData-name"
                label={`${typeName}${t('$入参名称$')}`}
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input
                  placeholder={`${t('$支持中英文和数字及-（）/ . #$')}`}
                  maxLength={30}
                  onBlur={(e) => onNameChange(e, 'inputData-')}
                />
              </Form.Item>
              <Form.Item
                name="inputData-identifier"
                label={`${typeName}${t('$入参标识符$')}`}
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input
                  placeholder={`${t('$仅支持英文和数字$')}`}
                  maxLength={30}
                  onBlur={(e) => onIdentifierChange(e, 'inputData-')}
                />
              </Form.Item>
              <DataType
                form={form}
                prefix={'inputData-'}
                visible={visible}
                dataParamterVal={inputParamterVal}
                isView={isView}
                parameterAddShow={inputParameterAddShow}
                setParameterAddShow={setInputParameterAddShow}
              />
            </div>
          )}
        </Form.Item>
      )}

      <Form.Item name="outputData" label="">
        {outputData && outputData.length === 0 && !outputDataAddShow && (
          <Button type="primary" onClick={openOutputDataAdd}>
            {typeName}
            {t('$出参$')}
          </Button>
        )}
        {outputData && outputData.length !== 0 && !outputDataAddShow && (
          <div className={cx(styles.list, isView ? styles.disable : '')}>
            <div className={styles.title}>
              {typeName}
              {t('$出参$')}
            </div>
            {outputData.map((item: any, index: number) => {
              return (
                // eslint-disable-next-line react/no-array-index-key
                <div className={styles.item} key={index}>
                  <div className={styles.info}>
                    <div className={styles.label}>
                      {typeName}
                      {t('$出参名称$')}
                      {'：'}
                    </div>
                    <div className={styles.name}>{item.name}</div>
                  </div>

                  {!isView && (
                    <div className={styles.operate}>
                      <div className={styles.btn} onClick={() => editOutputData(item)}>
                        {t('$编辑$')}
                      </div>
                      <div className={styles.btn} onClick={() => deleteOutputData(item)}>
                        {t('$删除$')}
                      </div>
                    </div>
                  )}

                  {isView && (
                    <div className={styles.operate}>
                      <div className={styles.btn} onClick={() => editOutputData(item)}>
                        {t('$查看$')}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {!isView && (
              <Form.Item>
                <Button type="dashed" onClick={openOutputDataAdd} block icon={<PlusOutlined />} />
              </Form.Item>
            )}
          </div>
        )}
        {outputDataAddShow && (
          <div className={styles.add}>
            <div className={styles.top}>
              <div className={styles.title}>
                {typeName}
                {t('$出参$')}
              </div>
              {!isView && (
                <div className={styles.operate}>
                  <div className={styles.btn} onClick={saveOutputData}>
                    {t('$保存$')}
                  </div>
                  <div className={styles.btn} onClick={cancelOutputData}>
                    {t('$取消$')}
                  </div>
                </div>
              )}

              {isView && (
                <div className={styles.operate}>
                  <div className={styles.btn} onClick={cancelOutputData}>
                    {t('$关闭$')}
                  </div>
                </div>
              )}
            </div>
            <Form.Item
              name="outputData-name"
              label={`${typeName}${t('$出参名称$')}`}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input
                placeholder={`${t('$支持中英文和数字及-（）/ . #$')}`}
                maxLength={30}
                onBlur={(e) => onNameChange(e, 'outputData-')}
              />
            </Form.Item>
            <Form.Item
              name="outputData-identifier"
              label={`${typeName}${t('$出参标识符$')}`}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input
                placeholder={`${t('$仅支持英文和数字$')}`}
                maxLength={30}
                onBlur={(e) => onIdentifierChange(e, 'outputData-')}
              />
            </Form.Item>
            <DataType
              form={form}
              prefix={'outputData-'}
              visible={visible}
              dataParamterVal={outputParamterVal}
              isView={isView}
              parameterAddShow={outputParameterAddShow}
              setParameterAddShow={setOutputParameterAddShow}
            />
          </div>
        )}
      </Form.Item>
    </div>
  )
}
export default Parameter
