/*
 * @Author: linqibin
 * @Date: 2023-05-08 10:28:35
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-25 17:30:26
 * @Description: 功能按钮
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Col, Form, Input, Row, Select, Tooltip } from 'antd'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ModelApi } from '@/api/device'
import { Icon } from '@components'
// import { _extendData } from './const'
import { useTranslation } from 'react-i18next'
interface IP {
  code: number
  form: any
  editData: any
  visible: boolean
}
const Extend: React.FC<IP> = ({ code, form, editData, visible }) => {
  const { t } = useTranslation('device')
  const { data: _extendData } = useQuery(['deviceShadow', code], async () => {
    if (!code) {
      return null
    }
    // const res: any = await ModelApi.getForm({
    //   code: code,
    // })
    // return res.data?.items || []
    return []
  })
  const objToArr = (obj: any) => {
    const arr: any = []
    for (const key in obj) {
      arr.push({
        label: obj[key],
        value: key,
      })
    }
    return arr
  }
  const linkCellToArr = (obj: any) => {
    const arr: any = []
    for (const key in obj) {
      arr.push({
        label: obj[key]?.label,
        value: key,
      })
    }
    return arr
  }
  const [linkCellType, setLinkCellType] = useState<any>('1')
  const extendData = useMemo(() => {
    return _extendData?.map((item: any) => {
      return {
        ...item,
        typeDesc: item.type === 'enum' ? objToArr(item.typeDesc) : item.typeDesc,
        linkCellOptions: item.type === 'linkCell' ? linkCellToArr(item.typeDesc) : undefined,
      }
    })
  }, [_extendData])
  useEffect(() => {
    if (!visible) {
      setLinkCellType('1')
      return
    }
    //编辑
    if (!!editData) {
      setLinkCellType(editData?.ext?.transferExp)
      return
    }
    //新增时得默认值
    extendData?.forEach((item: any) => {
      if (item.type === 'linkCell' && item.defaultVal) {
        setLinkCellType(item?.defaultVal)
        form.setFieldsValue({
          [`ext-${item.code}`]: item.defaultVal,
        })
        item?.typeDesc?.[item.defaultVal]?.items?.forEach((linkCellItem: any) => {
          form.setFieldsValue({
            [`ext-${item.code}.${linkCellItem.code}`]: linkCellItem.defaultVal,
          })
        })
      }
      if (item.type === 'enum' && item.defaultVal) {
        form.setFieldsValue({
          [`ext-${item.code}`]: parseInt(item.defaultVal, 10),
        })
      }
      if (item.type === 'range') {
        if (item?.typeDesc?.min?.defaultVal) {
          form.setFieldsValue({
            [`ext-${item.code}.min`]: item?.typeDesc?.min?.defaultVal,
          })
        }
        if (item?.typeDesc?.max?.defaultVal) {
          form.setFieldsValue({
            [`ext-${item.code}.max`]: item?.typeDesc?.max?.defaultVal,
          })
        }
      }
      if (item.defaultVal) {
        form.setFieldsValue({
          [`ext-${item.code}`]: item.defaultVal,
        })
      }
    })
  }, [editData, extendData, form, visible])
  const onValidatorChange = useCallback(
    (e: any, key: string, regExp: any) => {
      //截取出符合要求得字符串
      const reg = new RegExp(regExp)
      const value = e.target.value?.match(reg)?.join('') || ''
      form.setFieldsValue({
        [key]: value,
      })
    },
    [form],
  )
  return (
    <div>
      {extendData?.map((item: any) => {
        return (
          <Form.Item
            key={`ext-${item.code}`}
            label={item.name}
            name={`ext-${item.code}`}
            rules={[
              {
                required: item.required,
                message: `请输入${item.name}`,
              },
            ]}
          >
            {item.type === 'input' ? (
              <Input placeholder={`请输入${item.name}`} />
            ) : item.type === 'enum' ? (
              <Select
                placeholder={`请选择${item.name}`}
                allowClear
                showSearch
                optionFilterProp="label"
                options={item.typeDesc}
              />
            ) : item.type === 'int' ? (
              <Input
                placeholder={`请输入${item.name}(${item?.typeDesc?.min}~${item?.typeDesc?.max})`}
                type="number"
                min={item.typeDesc.min}
                max={item.typeDesc.max}
                onBlur={(e) => {
                  const v = parseInt(e.target.value, 10)
                  if (v < item.typeDesc.min) {
                    form.setFieldsValue({
                      [`ext-${item.code}`]: item.typeDesc.min,
                    })
                  }
                  if (v > item.typeDesc.max) {
                    form.setFieldsValue({
                      [`ext-${item.code}`]: item.typeDesc.max,
                    })
                  }
                }}
              />
            ) : item.type === 'text' ? (
              <Input
                placeholder={`请输入${item.name}${
                  item?.typeDesc?.regExpTips ? '(' + item?.typeDesc?.regExpTips + ')' : ''
                }`}
                onBlur={(e) => onValidatorChange(e, item.code, item?.typeDesc?.regExp)}
                maxLength={item?.typeDesc?.length || 30}
                showCount
              />
            ) : item.type === 'range' ? (
              <Row>
                <Col span={11}>
                  <Form.Item
                    key={`ext-${item.code}.min`}
                    label={''}
                    name={`ext-${item.code}.min`}
                    rules={[
                      {
                        required: item?.typeDesc?.min?.required,
                        message: `请输入${item.name}`,
                      },
                    ]}
                  >
                    <Input placeholder={`请输入${item.name}`} type={'number'} />
                  </Form.Item>
                </Col>
                <Col span={2}>
                  <div
                    style={{
                      width: '100%',
                      textAlign: 'center',
                    }}
                  >
                    ——
                  </div>
                </Col>
                <Col span={11}>
                  <Form.Item
                    key={`ext-${item.code}.max`}
                    label={''}
                    name={`ext-${item.code}.max`}
                    rules={[
                      {
                        required: item?.typeDesc?.max?.required,
                        message: `请输入${item.name}`,
                      },
                    ]}
                  >
                    <Input placeholder={`请输入${item.name}`} type={'number'} />
                  </Form.Item>
                </Col>
              </Row>
            ) : item.type === 'linkCell' ? (
              <div>
                <Select
                  placeholder={`请选择${item.name}`}
                  value={linkCellType}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  onChange={(value) => {
                    setLinkCellType(value)
                    form.setFieldsValue({
                      [`ext-${item.code}`]: value,
                    })
                  }}
                  options={item.linkCellOptions}
                />
                <Row>
                  {item?.typeDesc?.[linkCellType]?.items?.map((linkCellItem: any) => {
                    return (
                      <Col
                        span={24 / item?.typeDesc?.[linkCellType]?.items?.length}
                        key={linkCellItem.code}
                        style={{
                          marginTop: 10,
                        }}
                      >
                        <Form.Item
                          key={`ext-${item.code}.${linkCellItem.code}`}
                          label={''}
                          name={`ext-${item.code}.${linkCellItem.code}`}
                          rules={[
                            {
                              required: item?.required,
                              message: `请输入${linkCellItem?.name}`,
                            },
                          ]}
                        >
                          {linkCellItem?.type === 'number' ? (
                            <Input
                              placeholder={`请输入${linkCellItem.name}`}
                              type="number"
                              style={{
                                marginRight: 4,
                              }}
                              prefix={linkCellItem.name + '='}
                              onChange={() => {
                                form.setFieldsValue({
                                  [`ext-${item.code}`]: linkCellType,
                                })
                              }}
                              onBlur={() => {
                                form.setFieldsValue({
                                  [`ext-${item.code}`]: linkCellType,
                                })
                              }}
                            />
                          ) : linkCellItem?.type === 'text' ? (
                            <Input
                              placeholder={`${
                                linkCellItem?.typeDesc?.regExpTips
                                  ? linkCellItem?.typeDesc?.regExpTips
                                  : ''
                              }`}
                              onBlur={(e) => {
                                onValidatorChange(
                                  e,
                                  `ext-${item.code}.${linkCellItem.code}`,
                                  linkCellItem?.typeDesc?.regExp,
                                )
                                form.setFieldsValue({
                                  [`ext-${item.code}`]: linkCellType,
                                })
                              }}
                              style={{
                                marginRight: 4,
                              }}
                              prefix={linkCellItem.name + '='}
                              onChange={() => {
                                form.setFieldsValue({
                                  [`ext-${item.code}`]: linkCellType,
                                })
                              }}
                            />
                          ) : null}
                        </Form.Item>
                      </Col>
                    )
                  })}
                </Row>
              </div>
            ) : null}
          </Form.Item>
        )
      })}
      {extendData?.length === 0 && (
        <Form.Item
          name="ext-Json"
          label={
            <div>
              <span
                style={{
                  marginRight: '6px',
                }}
              >
                {t('$自定义配置$')}
              </span>
              <Tooltip placement="top" title={t('$JSON格式，长度限制1024字符$')} color={'#fff'}>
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
            },
          ]}
        >
          <Input.TextArea
            placeholder={t('$请输入自定义配置( JSON格式，长度限制1024字符 )$')}
            maxLength={1024}
            rows={8}
            showCount
          />
        </Form.Item>
      )}
    </div>
  )
}
export default Extend
