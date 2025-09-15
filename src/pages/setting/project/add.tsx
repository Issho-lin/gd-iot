/*
 * @Author: linqibin
 * @Date: 2023-05-11 15:11:01
 * @LastEditors: linqibin
 * @LastEditTime: 2023-06-02 15:49:56
 * @Description: 项目新增编辑
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useEffect, useRef, useMemo } from 'react'
import { AliMap, Modal, Text } from '@components'
import { Marker } from '@uiw/react-amap-marker'
import type { FormInstance } from 'antd'
import {
  Col,
  Form,
  Input,
  Row,
  Select,
  Button,
  message,
  Typography,
  Drawer,
  Space,
  TreeSelect,
} from 'antd'
import { ProjectTypesOpt } from '@/constans/project'
import { useOrgTree } from '@hooks'
import { withAMap } from '@/hoc'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  projectId?: number
  onSubmit?: (value: any) => void
  confirmLoading: boolean
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  projectId,
  onSubmit,
  confirmLoading,
}) => {
  const { t } = useTranslation('setting')
  const amap = useRef<AMap.Map>(null)
  // 打开地图标记
  const [showMap, setShowMap] = useState(false)
  //   经纬度
  const [lng, setLng] = useState<number>()
  const [lat, setLat] = useState<number>()
  //   搜索地址
  const [address, setAddress] = useState<string>()
  //   点击地图
  const onMapClick = (event: AMap.MapsEvent) => {
    const { lnglat } = event
    if (lnglat.lng && lnglat.lat) {
      setLng(lnglat.lng)
      setLat(lnglat.lat)
    }
  }
  //   解析地址
  const geoCode = (city: string) => {
    return new Promise((resolve: (res: any) => void) => {
      try {
        // @ts-ignore
        new AMap.Geocoder({}).getLocation(city, (status: string, result: any) => {
          console.log(result)
          if (status === 'complete' && result?.geocodes?.length) {
            const lnglat = result.geocodes[0].location
            resolve(lnglat)
          } else {
            message.info(t('$无法解析该位置$'))
          }
        })
      } catch (err) {
        console.log(err)
      }
    })
  }
  //   搜索地址
  const onSearchAddress = async (v: string) => {
    const res = await geoCode(v)
    if (res) {
      setLng(res.lng)
      setLat(res.lat)
      setTimeout(() => {
        // @ts-ignore
        amap.current?.setFitView()
      }, 100)
    }
  }
  const marker = useMemo(() => {
    if (lng && lat) {
      return {
        visible: true,
        position: new AMap.LngLat(lng, lat),
      }
    }
    return {
      visible: false,
      position: new AMap.LngLat(114.057868, 22.543099),
    }
  }, [lng, lat])

  //   确定坐标选择
  const onConfirmGnote = () => {
    setShowMap(false)
    if (lng && lat) {
      form.setFieldsValue({
        gnote: `${lng},${lat}`,
      })
    }
  }
  //  关闭弹窗重置表单
  useEffect(() => {
    if (!visible) {
      form.resetFields()
    } else {
      // 初始化经纬度
      const longitude = form.getFieldValue('longitude')
      const latitude = form.getFieldValue('latitude')
      if (!longitude || !latitude) {
        amap.current?.setCenter(new AMap.LngLat(114.057868, 22.543099))
        return
      }
      setLng(longitude)
      setLat(latitude)
      amap.current?.setCenter(new AMap.LngLat(longitude, latitude))
    }
  }, [form, visible])
  //   机构树
  const { data: orgTree } = useOrgTree(['orgTree'])

  //   表单提交
  const onFinish = (value: any) => {
    onSubmit?.({
      ...value,
      gnote: undefined,
      longitude: lng,
      latitude: lat,
      projectId,
    })
  }
  return (
    <>
      <Modal
        open={visible}
        onCancel={onCancel}
        onOk={() => form.submit()}
        width={740}
        title={projectId ? t('$编辑项目$') : t('$新增项目$')}
        confirmLoading={confirmLoading}
        forceRender
      >
        <Form
          form={form}
          labelCol={{
            span: 8,
          }}
          wrapperCol={{
            span: 14,
          }}
          onFinish={onFinish}
        >
          <Row>
            <Col span={12}>
              <Form.Item
                label={t('$项目名称$')}
                name="projectName"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item label={t('$项目类型$')} name="projectType">
                <Select options={ProjectTypesOpt} allowClear showSearch optionFilterProp="label" />
              </Form.Item>
              <Form.Item label={t('$项目管理员$')} name="managerName">
                <Input />
              </Form.Item>
              <Form.Item
                label={t('$项目地址$')}
                name="street"
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input />
              </Form.Item>
              <Form.Item label={t('$项目面积$')} name="projectArea">
                <Input addonAfter="m²" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label={t('$项目编号$')} name="projectCode">
                <Input placeholder={t('$新增后自动生成$')} readOnly />
              </Form.Item>
              <Form.Item
                label={t('$关联机构$')}
                name="orgId"
                rules={[
                  {
                    required: true,
                    message: t('$请选择关联机构$'),
                  },
                ]}
              >
                <TreeSelect treeData={orgTree} showSearch treeNodeFilterProp="title" />
              </Form.Item>
              <Form.Item label={t('$联系电话$')} name="telephone">
                <Input />
              </Form.Item>
              <Form.Item label={t('$坐标$')} required>
                <Space>
                  <Form.Item
                    name="gnote"
                    noStyle
                    rules={[
                      {
                        required: true,
                        message: t('$请选取坐标$'),
                      },
                    ]}
                  >
                    <Text />
                  </Form.Item>
                  <Typography.Link
                    onClick={() => {
                      setShowMap(true)
                      setTimeout(() => {
                        // @ts-ignore
                        amap.current?.setFitView()
                      }, 1000)
                    }}
                  >
                    {t('$选取$')}
                  </Typography.Link>
                </Space>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item
                label={t('$备注$')}
                name="remarks"
                labelCol={{
                  span: 4,
                }}
                wrapperCol={{
                  span: 19,
                }}
              >
                <Input.TextArea rows={6} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
      <Drawer
        title={
          <Row
            justify="space-between"
            align="middle"
            style={{
              fontSize: 16,
            }}
          >
            {t('$选取坐标$')}
            {lng && lat ? '(' + lng + ',' + lat + ')' : ''}
            <Button type="link" size="large" onClick={onConfirmGnote}>
              {t('$确定$')}
            </Button>
          </Row>
        }
        open={showMap}
        width={800}
        onClose={() => setShowMap(false)}
        closeIcon={null}
      >
        <Space
          direction="vertical"
          style={{
            width: '100%',
          }}
        >
          <Input.Search
            placeholder={t('$试试输入地址搜索$')}
            style={{
              width: 280,
            }}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onSearch={onSearchAddress}
          />
          <AliMap width="100%" height={600} onClick={onMapClick} ref={amap}>
            <Marker visiable={marker.visible} position={marker.position} />
          </AliMap>
        </Space>
      </Drawer>
    </>
  )
}
export default withAMap(AddModal)
