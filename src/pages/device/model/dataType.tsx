/*
 * @Author:liuyue
 * @Date: 2023-05-16 16:19:58
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-19 15:36:15
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Form, Input, Radio, Select, Space, Tooltip } from 'antd'
import type { FormInstance } from 'antd'
import { valueTypeOp } from './const'
import { useCallback, useEffect, useState } from 'react'
import styles from './defineModel.module.less'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import './defineModel.module.less'
import cx from 'classnames'
import PropertyParameter from './propertyParameter'
import { useTranslation } from 'react-i18next'
interface IP {
  form: FormInstance
  prefix?: string
  dataTypeVal?: string
  isView?: boolean
  visible?: boolean
  notSTRUCT?: boolean
  isARRAY?: boolean
  dataParamterVal?: any
  parameterAddShow?: any
  setParameterAddShow?: any
  isProperty?: boolean
}
const DataType: React.FC<IP> = ({
  form,
  prefix = '',
  dataTypeVal,
  isView,
  visible,
  notSTRUCT = false,
  isARRAY = false,
  dataParamterVal,
  parameterAddShow,
  setParameterAddShow,
  isProperty,
}) => {
  const { t } = useTranslation('device')
  //参数值
  const [parameterValue, setParameterValue] = useState<any>([])

  //数值类型
  const [valueType, setValueType] = useState('INT')
  const onValueTypeChange = useCallback(
    (v: string) => {
      setValueType(v)
      const op: any = {}
      op[`${prefix}dataSpec`] = undefined
      op[`${prefix}zero`] = undefined
      op[`${prefix}one`] = undefined
      op[`${prefix}ENUM`] = undefined
      op[`${prefix}min`] = undefined
      op[`${prefix}max`] = undefined
      op[`${prefix}unit`] = undefined
      op[`${prefix}step`] = undefined
      op[`${prefix}length`] = 100
      op[`${prefix}paramter`] = undefined

      //重置数值范围
      form?.setFieldsValue(op)
      if (setParameterAddShow) setParameterAddShow(false)
      setParameterValue([])
      if (v === 'ARRAY') {
        form.setFieldsValue({
          [prefix + 'array-dataType']: 'INT',
        })
      }
    },
    [form, prefix, setParameterAddShow],
  )
  useEffect(() => {
    const parameter = form.getFieldValue(`${prefix}parameter`)
    if (parameter && Array.isArray(parameter)) {
      setParameterValue(parameter)
    }
  }, [form, prefix])
  useEffect(() => {
    if (dataParamterVal) {
      setParameterValue(dataParamterVal)
    }
  }, [dataParamterVal])
  useEffect(() => {
    if (visible) {
      setValueType(form.getFieldValue(prefix + 'dataType') || 'INT')
    }
  }, [form, prefix, visible])
  useEffect(() => {
    if (dataTypeVal) {
      setValueType(dataTypeVal)
    }
  }, [dataTypeVal])
  useEffect(() => {
    form.setFieldsValue({
      [prefix + 'length']: 100,
    })
  }, [form, prefix])

  const enableValidation = Form.useWatch('enableValidation', form)

  return (
    <>
      <Form.Item
        name={prefix + 'dataType'}
        label={!isARRAY ? t('$数值类型$') : t('$元素数据类型$')}
        rules={[
          {
            required: true,
            message: t('$请选择数值类型$'),
          },
        ]}
      >
        {!isARRAY && (
          <Select
            placeholder={t('$请选择数值类型$')}
            options={valueTypeOp.filter(
              (item) => !notSTRUCT || !['STRUCT', 'ARRAY'].includes(item.value),
            )}
            onChange={onValueTypeChange}
            defaultValue={'INT'}
            allowClear
            showSearch
            optionFilterProp="label"
          />
        )}
        {isARRAY && (
          <Radio.Group
            onChange={(e) => {
              onValueTypeChange(e.target.value)
            }}
            defaultValue={'INT'}
          >
            <Radio value={'INT'}>int32</Radio>
            <Radio value={'FLOAT'}>float</Radio>
            <Radio value={'DOUBLE'}>double</Radio>
            <Radio value={'TEXT'}>text</Radio>
            <Radio value={'STRUCT'}>struct</Radio>
          </Radio.Group>
        )}
      </Form.Item>

      <Form.Item
        name={prefix + 'dataSpec'}
        label={
          valueType === 'DATE'
            ? t('$时间格式$')
            : ['TEXT', 'STRUCT', 'ARRAY'].includes(valueType)
            ? ''
            : t('$数值范围$')
        }
      >
        {
          //布尔
          valueType === 'BOOL' && (
            <>
              <div className={styles.row}>
                0 <div className={styles.straightLine} />{' '}
                <Form.Item name={prefix + 'zero'} label="">
                  <Input placeholder={t('$请输入描述$')} maxLength={30} />
                </Form.Item>
              </div>

              <div className={styles.row}>
                1 <div className={styles.straightLine} />{' '}
                <Form.Item name={prefix + 'one'} label="">
                  <Input placeholder={t('$请输入描述$')} maxLength={30} />
                </Form.Item>
              </div>
            </>
          )
        }

        {
          //透传
          valueType === 'RAW' && <div className={styles.transmission}>{t('$以JSON形式透传$')}</div>
        }

        {
          //枚举型
          valueType === 'ENUM' && (
            <Form.List name={prefix + 'ENUM'}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <div key={key} className={styles.ENUMItem}>
                      <Space
                        style={{
                          display: 'flex',
                          marginBottom: 8,
                        }}
                        align="baseline"
                      >
                        <Form.Item
                          {...restField}
                          name={[name, 'first']}
                          rules={[
                            {
                              required: true,
                              message: t('$请输入参数值$'),
                            },
                          ]}
                        >
                          <Input
                            placeholder={t('$请输入参数值(除中文外)$')}
                            maxLength={30}
                            onBlur={(e) => {
                              //限制不能输入中文
                              const value = e.target.value?.replace(/[\u4e00-\u9fa5]/gi, '')
                              const originValue = form.getFieldValue(`${prefix}ENUM`)
                              originValue[key].first = value
                              form.setFieldsValue({
                                [`${prefix}ENUM`]: originValue,
                              })
                            }}
                          />
                        </Form.Item>
                        <Form.Item
                          {...restField}
                          name={[name, 'last']}
                          rules={[
                            {
                              required: true,
                              message: t('$请输入描述$'),
                            },
                          ]}
                        >
                          <Input placeholder={t('$请输入描述$')} maxLength={30} />
                        </Form.Item>
                      </Space>
                      {!isView && <MinusCircleOutlined onClick={() => remove(name)} />}
                    </div>
                  ))}
                  {!isView && (
                    <Form.Item>
                      <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />} />
                    </Form.Item>
                  )}
                </>
              )}
            </Form.List>
          )
        }

        {
          //整型、单精度浮点型、双精度浮点型
          ['INT', 'FLOAT', 'DOUBLE'].includes(valueType) && (
            <div className={cx(styles.row, styles.only)}>
              <Form.Item name={prefix + 'min'} label="">
                <Input placeholder={t('$请输入数值$')} maxLength={30} type={'number'} />
              </Form.Item>
              <div className={styles.straightLine} />
              <Form.Item name={prefix + 'max'} label="">
                <Input placeholder={t('$请输入数值$')} maxLength={30} type={'number'} />
              </Form.Item>
            </div>
          )
        }

        {
          //TEXT类型（即string）
          valueType === 'TEXT' && (
            <div className={cx(styles.row, styles.only)}>
              <Form.Item
                name={prefix + 'length'}
                label={t('$数据长度$')}
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input
                  placeholder={t('$请输入数据长度$')}
                  maxLength={3}
                  type={'number'}
                  min={1}
                  max={500}
                  onBlur={(e) => {
                    //截取出数字且不能小于0不能大于500
                    const value = parseInt(e.target.value.replace(/[^0-9]/gi, ''), 10)
                    if (value < 0) {
                      form.setFieldsValue({
                        [prefix + 'length']: 1,
                      })
                    }
                    if (value > 500) {
                      form.setFieldsValue({
                        [prefix + 'length']: 500,
                      })
                    }
                  }}
                />
              </Form.Item>
            </div>
          )
        }

        {
          //日期数据类型DATE
          valueType === 'DATE' && (
            <div className={styles.transmission}>{t('$String类型的UTC时间戳（毫秒）$')}</div>
          )
        }

        {
          //JSON对象
          valueType === 'STRUCT' && (
            <PropertyParameter
              form={form}
              parameterAddShow={parameterAddShow}
              setParameterAddShow={setParameterAddShow}
              parameterValue={parameterValue}
              visible={visible}
              isView={isView}
              prefix={prefix}
            />
          )
        }

        {
          //数组对象
          valueType === 'ARRAY' && (
            <DataType
              form={form}
              prefix={prefix + 'array-'}
              visible={visible}
              isARRAY={true}
              isView={isView}
              parameterAddShow={parameterAddShow}
              setParameterAddShow={setParameterAddShow}
            />
          )
        }
      </Form.Item>

      {isProperty && (!isARRAY || ['INT', 'FLOAT', 'DOUBLE'].includes(valueType)) && (
        <Form.Item label="是否开启校验数值" name="enableValidation" initialValue={false}>
          <Radio.Group>
            <Radio value={false}>否</Radio>
            <Radio value={true}>是</Radio>
          </Radio.Group>
        </Form.Item>
      )}
      {isProperty && ['INT', 'FLOAT', 'DOUBLE'].includes(valueType) && !enableValidation && (
        <Form.Item label="范围超限数据是否告警" name="overflowPolicy" initialValue={false}>
          <Radio.Group>
            <Radio value={false}>否</Radio>
            <Radio value={true}>是</Radio>
          </Radio.Group>
        </Form.Item>
      )}
      {!isProperty && ['INT', 'FLOAT', 'DOUBLE'].includes(valueType) && !isARRAY && (
        <Form.Item name={prefix + 'isOverType'} label={'超限数据处理方式'}>
          <Radio.Group defaultValue={'1'}>
            <Tooltip
              placement="top"
              title={'忽略当次属性上报记录，不在执行后续逻辑'}
              color={'#fff'}
            >
              <Radio value={'1'}>丢弃</Radio>
            </Tooltip>

            <Tooltip
              placement="top"
              title={'保留此次属性上报记录，继续执行后续逻辑'}
              color={'#fff'}
            >
              <Radio value={'2'}>保留</Radio>
            </Tooltip>

            <Tooltip placement="top" title={'保留此次属性上报记录，并生成告警'} color={'#fff'}>
              <Radio value={'3'}>告警</Radio>
            </Tooltip>
          </Radio.Group>
        </Form.Item>
      )}

      {['INT', 'FLOAT', 'DOUBLE'].includes(valueType) && (
        <Form.Item name={prefix + 'unit'} label={t('$单位$')}>
          <Input placeholder={t('$请输入单位$')} maxLength={30} />
        </Form.Item>
      )}
      {['INT', 'FLOAT', 'DOUBLE'].includes(valueType) && (
        <Form.Item name={prefix + 'step'} label={t('$步长$')}>
          <Input placeholder={t('$请输入步长$')} maxLength={10} type={'number'} />
        </Form.Item>
      )}
    </>
  )
}
export default DataType
