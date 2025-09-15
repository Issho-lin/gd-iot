/*
 * @Author:liuyue
 * @Date: 2023-05-16 16:19:58
 * @LastEditors: liuyue
 * @LastEditTime: 2023-11-15 10:57:40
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
  parameterAddShow: boolean
  setParameterAddShow: (value: boolean) => void
  parameterValue?: any
  visible?: boolean
  isView?: boolean
  prefix?: string
}
const PropertyParameter: React.FC<IP> = ({
  form,
  parameterAddShow,
  setParameterAddShow,
  parameterValue,
  visible,
  isView,
  prefix = '',
}) => {
  const { t } = useTranslation('device')
  //参数
  const [parameterData, setParameterData] = useState<any>([])
  const [isEditParameterData, setIsEditParameterData] = useState(false)
  const [beforeEditParameterName, setBeforeEditParameterName] = useState('')
  const [dataTypeVal, setDataTypeVal] = useState<any>('INT')
  useEffect(() => {
    setParameterData(parameterValue)
  }, [parameterValue])

  //重置
  useEffect(() => {
    if (!visible) {
      setParameterData([])
      setIsEditParameterData(false)
      setBeforeEditParameterName('')
      setParameterAddShow(false)
    }
  }, [setParameterAddShow, visible])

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
    [],
  )

  //打开新增
  const openParameterDataAdd = useCallback(() => {
    setIsEditParameterData(false)
    setParameterAddShow(true)
    form.setFieldsValue({
      [`${prefix}parameter-dataType`]: 'INT',
    })
  }, [form, prefix, setParameterAddShow])

  //打开编辑
  const editParameterData = useCallback(
    (item: any) => {
      setParameterAddShow(true)
      setIsEditParameterData(true)
      setBeforeEditParameterName(item.name)
      setDataTypeVal(item.dataType)
      const op: any = {}
      op[`${prefix}parameter-name`] = item.name
      op[`${prefix}parameter-identifier`] = item.identifier
      op[`${prefix}parameter-dataType`] = item.dataType
      op[`${prefix}parameter-dataSpec`] = item.dataSpec
      op[`${prefix}parameter-zero`] = item.zero
      op[`${prefix}parameter-one`] = item.one
      op[`${prefix}parameter-ENUM`] = item.ENUM
      op[`${prefix}parameter-min`] = item.min
      op[`${prefix}parameter-max`] = item.max
      op[`${prefix}parameter-unit`] = item.unit
      op[`${prefix}parameter-step`] = item.step
      op[`${prefix}parameter-length`] = item.length
      form?.setFieldsValue(op)
    },
    [form, prefix, setParameterAddShow],
  )

  //删除
  const deleteParameterData = useCallback(
    (item: { identifier: any }) => {
      setParameterData([...parameterData.filter((i: any) => i.identifier !== item.identifier)])
    },
    [parameterData],
  )

  //取消
  const cancelParameter = useCallback(() => {
    setParameterAddShow(false)
    setIsEditParameterData(false)
    setBeforeEditParameterName('')
    const op: any = {}
    op[`${prefix}parameter-name`] = undefined
    op[`${prefix}parameter-identifier`] = undefined
    op[`${prefix}parameter-dataType`] = undefined
    op[`${prefix}parameter-dataSpec`] = undefined
    op[`${prefix}parameter-zero`] = undefined
    op[`${prefix}parameter-one`] = undefined
    op[`${prefix}parameter-ENUM`] = undefined
    op[`${prefix}parameter-min`] = undefined
    op[`${prefix}parameter-max`] = undefined
    op[`${prefix}parameter-unit`] = undefined
    op[`${prefix}parameter-step`] = undefined
    op[`${prefix}parameter-length`] = undefined
    form?.setFieldsValue(op)
  }, [form, prefix, setParameterAddShow])

  //点击保存-确认新增或编辑
  const addOrEditParameter = useCallback(() => {
    form
      .validateFields([
        `${prefix}parameter-name`,
        `${prefix}parameter-identifier`,
        `${prefix}parameter-dataType`,
        `${prefix}parameter-dataSpec`,
        `${prefix}parameter-zero`,
        `${prefix}parameter-one`,
        `${prefix}parameter-ENUM`,
        `${prefix}parameter-min`,
        `${prefix}parameter-max`,
        `${prefix}parameter-unit`,
        `${prefix}parameter-step`,
        `${prefix}parameter-length`,
      ])
      .then((values) => {
        if (
          !checkUniqueness(
            form.getFieldValue(`${prefix}parameter-name`),
            form.getFieldValue(`${prefix}parameter-identifier`),
            parameterData,
            beforeEditParameterName,
          )
        ) {
          return
        }
        const param = {
          name: values[`${prefix}parameter-name`],
          identifier: values[`${prefix}parameter-identifier`],
          dataType: values[`${prefix}parameter-dataType`],
          dataSpec: values[`${prefix}parameter-dataSpec`],
          zero: values[`${prefix}parameter-zero`],
          one: values[`${prefix}parameter-one`],
          ENUM: values[`${prefix}parameter-ENUM`],
          min: values[`${prefix}parameter-min`],
          max: values[`${prefix}parameter-max`],
          unit: values[`${prefix}parameter-unit`],
          step: values[`${prefix}parameter-step`],
          length: values[`${prefix}parameter-length`],
        }
        if (isEditParameterData) {
          //编辑替换
          setParameterData([
            ...parameterData.map((item: any) => {
              if (item.name === beforeEditParameterName) {
                return param
              }
              return item
            }),
          ])
        } else {
          //新增增加
          setParameterData([...parameterData, param])
        }
        cancelParameter()
      })
  }, [
    form,
    prefix,
    checkUniqueness,
    parameterData,
    beforeEditParameterName,
    isEditParameterData,
    cancelParameter,
  ])
  useEffect(() => {
    form.setFieldsValue({
      [`${prefix}parameter`]: parameterData,
    })
  }, [parameterData, form, prefix])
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
      <Form.Item name={`${prefix}parameter`} label="">
        {parameterData && parameterData?.length === 0 && !parameterAddShow && (
          <Button type="primary" onClick={openParameterDataAdd}>
            {t('$新增参数$')}
          </Button>
        )}
        {parameterData && parameterData?.length !== 0 && !parameterAddShow && (
          <div className={cx(styles.list, isView ? styles.disable : '')}>
            <div className={styles.title}>{t('$新增参数$')}</div>
            {parameterData?.map((item: any, index: number) => {
              return (
                // eslint-disable-next-line react/no-array-index-key
                <div className={styles.item} key={index}>
                  <div className={styles.info}>
                    <div className={styles.label}>{t('$参数名称：$')}</div>
                    <div className={styles.name}>{item.name}</div>
                  </div>
                  {!isView && (
                    <div className={styles.operate}>
                      <div className={styles.btn} onClick={() => editParameterData(item)}>
                        {t('$编辑$')}
                      </div>
                      <div className={styles.btn} onClick={() => deleteParameterData(item)}>
                        {t('$删除$')}
                      </div>
                    </div>
                  )}

                  {isView && (
                    <div className={styles.operate}>
                      <div className={styles.btn} onClick={() => editParameterData(item)}>
                        {t('$查看$')}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
            {!isView && (
              <Form.Item>
                <Button
                  type="dashed"
                  onClick={openParameterDataAdd}
                  block
                  icon={<PlusOutlined />}
                />
              </Form.Item>
            )}
          </div>
        )}
        {parameterAddShow && (
          <div className={styles.add}>
            <div className={styles.top}>
              <div className={styles.title}>{t('$新增参数$')}</div>
              {!isView && (
                <div className={styles.operate}>
                  <div className={styles.btn} onClick={addOrEditParameter}>
                    {t('$保存$')}
                  </div>
                  <div className={styles.btn} onClick={cancelParameter}>
                    {t('$取消$')}
                  </div>
                </div>
              )}
              {isView && (
                <div className={styles.operate}>
                  <div className={styles.btn} onClick={cancelParameter}>
                    {t('$关闭$')}
                  </div>
                </div>
              )}
            </div>
            <Form.Item
              name={`${prefix}parameter-name`}
              label={t('$功能名称$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input
                placeholder={t('$请输入功能名称(支持中英文和数字及-（）/ . #)$')}
                maxLength={30}
                onBlur={(e) => onNameChange(e, ' ')}
              />
            </Form.Item>
            <Form.Item
              name={`${prefix}parameter-identifier`}
              label={t('$标识符$')}
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input
                placeholder={t('$请输入标识符(仅支持英文和数字)$')}
                maxLength={30}
                onBlur={(e) => onIdentifierChange(e, ' ')}
              />
            </Form.Item>
            <DataType
              form={form}
              prefix={`${prefix}parameter-`}
              visible={visible}
              notSTRUCT={true}
              dataTypeVal={dataTypeVal}
              isView={isView}
            />
          </div>
        )}
      </Form.Item>
    </div>
  )
}
export default PropertyParameter
