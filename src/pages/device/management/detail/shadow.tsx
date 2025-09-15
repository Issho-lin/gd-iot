/*
 * @Author: liuyue
 * @Date: 2023-07-27 11:15:47
 * @LastEditors: liuyue
 * @LastEditTime: 2024-08-21 15:35:17
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import styles from './shadow.module.less'
import { Button, Form, Input, message, Modal, Select, Space } from 'antd'
import { DeviceApi, ModelApi } from '@/api/device'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import Property from './property'
import { useTranslation } from 'react-i18next'
interface IP {
  did?: any
  deviceNumber?: any
  productKey?: any
}
const Shadow: React.FC<IP> = ({ did, deviceNumber, productKey }) => {
  const { t } = useTranslation('device')
  const queryClient = useQueryClient()
  const [jsonData, setJsonData] = useState<any>({})
  const [updataTime, setUpdataTime] = useState<any>(null)
  const [properties, setProperties] = useState([])
  const { data: deviceShadow } = useQuery(['deviceShadow', did], async () => {
    if (!did) {
      return null
    }
    const res: any = await DeviceApi.getDeviceShadow({
      did: did,
    })
    return res?.data
  })
  useEffect(() => {
    setJsonData(deviceShadow ? JSON.stringify(deviceShadow, null, 4) : '--')
  }, [deviceShadow])
  useEffect(() => {
    //遍历a中的time 找到最大值
    let maxTime = 0
    for (const key in deviceShadow) {
      if (Object.prototype.hasOwnProperty.call(deviceShadow, key)) {
        const element = deviceShadow[key]
        for (const key2 in element) {
          if (Object.prototype.hasOwnProperty.call(element, key2)) {
            const element2 = element[key2]
            // eslint-disable-next-line max-depth
            if (element2?.time > maxTime) {
              maxTime = element2?.time
            }
          }
        }
      }
    }
    setUpdataTime(maxTime ? dayjs(maxTime).format('YYYY-MM-DD HH:mm:ss') : '--')
  }, [deviceShadow])
  const updataShadow = useCallback(() => {
    queryClient.fetchQuery(['deviceShadow', did])
    message.success(t('$更新成功$'))
  }, [])

  //属性下拉值
  const { data: attributeOp } = useQuery(['attributeOp', did], async () => {
    if (!productKey) {
      return []
    }

    const attributeRes: any = await ModelApi.getModelPage({
      productKey: productKey,
    })
    const attributeData = attributeRes?.data?.properties?.map((item: any) => {
      return {
        label: item?.identifier,
        value: item?.identifier,
        type: item?.dataType?.type,
        item: item,
      }
    })
    return attributeData
  })
  const [form] = Form.useForm()
  const [showModal, setShowModal] = useState(false)
  const onSetShadow = () => {
    setShowModal(true)
    const obj = deviceShadow?.desired || {}
    const properties: any = []
    Object.keys(obj).forEach((key) => {
      attributeOp?.forEach((attr: { label: any; type: string }) => {
        if (attr?.label === key) {
          let val = obj[key]?.value
          if (attr.type === 'DATE') {
            val = dayjs(obj[key]?.value)
          }
          properties.push({
            key: key,
            value: val,
          })
        }
      })
    })
    form.setFieldValue('properties', properties)
    setProperties(properties)
  }
  const onModalCancel = () => {
    setShowModal(false)
    form.resetFields()
  }

  // 新增接口
  const { mutate: onSetShadowFinish } = useMutation(
    ['properties'],
    async (param: DeviceApi.DeviceDesiredParam) => {
      const res: any = await DeviceApi.setDeviceDesired(param)
      return {
        code: res.code,
        data: res.data,
      }
    },
    {
      onSuccess: ({ code, data }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['deviceShadow', did])
        // onModalCancel()
      },
    },
  )

  // 删除
  const { mutate: onDelete } = useMutation(
    ['deletePage'],
    async (param: DeviceApi.DeviceDesiredParam) => {
      return await DeviceApi.deleteDeviceDesired(param)
    },
    {
      onSuccess: ({ code }) => {
        if (code !== 200) {
          return
        }
        queryClient.fetchQuery(['deviceShadow', did])
      },
    },
  )
  const onFormFinish = (value: any) => {
    const handleData = value?.properties?.map(
      (item: { key: any; value: string | number | Date | dayjs.Dayjs | null | undefined }) => {
        let result = item
        attributeOp?.forEach((attr: { label: any; type: string }) => {
          if (attr?.label === item.key) {
            let val = item.value
            if (attr.type === 'DATE') {
              val = new Date(dayjs(item.value)?.format('YYYY-MM-DD HH:mm:ss'))?.getTime()
            }
            result = {
              ...item,
              value: val,
            }
          }
        })
        return result
      },
    )
    const properties = handleData?.reduce(
      (
        acc: {
          [x: string]: any
        },
        current: {
          key: string | number
          value: any
        },
      ) => {
        acc[current.key] = current.value
        return acc
      },
      {},
    )
    onSetShadowFinish({
      properties,
      did,
      deviceNumber,
      productKey,
    })
  }
  const attributeOpShow = useMemo(() => {
    const list = properties?.map((item: { key: any }) => item?.key) || []
    return (
      attributeOp?.map((item: { value: any }) => {
        return {
          ...item,
          disabled: !!list?.includes(item.value),
        }
      }) || []
    )
  }, [properties, attributeOp])
  return (
    <>
      <div className={styles.shadow}>
        <div className={styles.desired}>
          <Button type="primary" onClick={onSetShadow}>
            {t('$设置设备影子预期值$')}
          </Button>
          <Button type="primary" onClick={updataShadow}>
            {t('$刷新$')}
          </Button>
        </div>
        <div className={styles.title}>
          <div>{t('$当前设备影子$')}</div>
          <div>
            {t('$最后更新时间：$')}
            {updataTime}
          </div>
        </div>

        <Input.TextArea value={jsonData} readOnly />
      </div>

      <Modal
        open={showModal}
        onOk={() => form.submit()}
        onCancel={onModalCancel}
        title={t('$设置设备影子预期值$')}
        className={styles.association}
        footer={null}
        width={700}
        bodyStyle={{
          padding: '30px 60px',
        }}
      >
        <Form form={form} onFinish={onFormFinish} layout="vertical" className={styles.setShadow}>
          <Form.Item
            name="properties"
            label={t('$预期值$')}
            rules={[
              {
                required: true,
              },
            ]}
          >
            <Form.List name={'properties'}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }, index) => (
                    <div key={key} className={styles.propertiesItem}>
                      <Space
                        style={{
                          display: 'flex',
                          marginBottom: 8,
                        }}
                        align="baseline"
                      >
                        <Form.Item
                          {...restField}
                          name={[name, 'key']}
                          rules={[
                            {
                              required: true,
                              message: t('$请选择标识符$'),
                            },
                          ]}
                        >
                          <Select
                            options={attributeOpShow}
                            showSearch
                            optionFilterProp="label"
                            placeholder={t('$请选择标识符$')}
                            disabled={!!form.getFieldValue('properties')?.[index]?.key}
                            onChange={() => {
                              if (!!form.getFieldValue('properties')?.[index]?.key) {
                                setProperties(form.getFieldValue('properties'))
                              }
                            }}
                          />
                        </Form.Item>

                        <Property
                          item={
                            attributeOpShow?.filter(
                              (item: any) =>
                                item.label === form.getFieldValue('properties')?.[index]?.key,
                            )?.[0]?.item
                          }
                          restField={restField}
                          name={name}
                          onChange={() => {
                            if (!!form.getFieldValue('properties')?.[index]?.value) {
                              setProperties(form.getFieldValue('properties'))
                              form.submit()
                            }
                          }}
                        />
                      </Space>
                      <MinusCircleOutlined
                        onClick={() => {
                          if (!!form.getFieldValue('properties')?.[index]?.key) {
                            onDelete({
                              properties: [form.getFieldValue('properties')?.[index]?.key],
                              did,
                            })
                          }
                          remove(name)
                          setProperties(form.getFieldValue('properties'))
                        }}
                      />
                    </div>
                  ))}
                  <Form.Item>
                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />} />
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}
export default Shadow
