/*
 * @Author: liuyue
 * @Date: 2023-05-08 18:33:32
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-22 11:32:32
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { ModelApi } from '@/api/device'
import { ProductNodeTypeOpt } from '@/constans/product'
import { Icon, Modal, Table } from '@components'
import { useQuery } from '@tanstack/react-query'
import type { FormInstance } from 'antd'
import { Cascader, Form, Input, Radio, Select, Tooltip, Upload, message } from 'antd'
import { useCallback, useEffect, useState } from 'react'
import { connectMap } from './const'
import './add.module.less'
import { fileToText } from '@/utils/file'
import { productType as productTypes } from '@/api/device'
import type { DefaultOptionType } from 'antd/es/select'
import modal from 'antd/es/modal'
import { useTranslation } from 'react-i18next'

const RadioGroup = Radio.Group
interface IP {
  visible: boolean
  onCancel?: () => void
  form: FormInstance
  onFinish?: (value: any) => void
  confirmLoading?: boolean
  id?: any
  tagOption?: any[]
  srcProductKey?: any
  isImport: boolean
  importFinish?: () => void
}
const AddModal: React.FC<IP> = ({
  visible,
  onCancel,
  form,
  onFinish,
  confirmLoading,
  id,
  tagOption,
  srcProductKey,
  isImport,
  importFinish,
}) => {
  const { t } = useTranslation('device')
  const { i18n } = useTranslation()
  // 标准分类
  const { data: sceneTree } = useQuery(['sceneTree'], async () => {
    const res: any = await productTypes.getSceneTypeTree()
    return res.data
      ?.map((item: any) => {
        return {
          value: item.sceneTypeId,
          label: item.sceneTypeName,
          children: item.children
            ?.map((j: { productTypeId: any; productTypeName: any }) => {
              return {
                value: j.productTypeId,
                label: j.productTypeName,
              }
            })
            ?.filter((i: { value: number }) => i?.value !== 122150438665540),
        }
      })
      ?.filter((i: { children: string | any[] }) => i?.children?.length !== 0)
  })
  const filter = (inputValue: string, path: DefaultOptionType[]) =>
    path.some(
      (option) => (option.label as string).toLowerCase().indexOf(inputValue.toLowerCase()) > -1,
    )

  //编辑
  const [nodeType, setNodeType] = useState<string>('')
  const [connectType, setConnectType] = useState<any>('')
  const [productType, setProductType] = useState<any>()
  useEffect(() => {
    if (visible && id) {
      setNodeType(form.getFieldValue('nodeType'))
      setConnectType(form.getFieldValue('productConnectType'))
      if (form.getFieldValue('productTypeId') === 122150438665540) {
        setProductType(122150438665540)
        form.setFieldValue('productType', 122150438665540)
        form.setFieldValue('productTypeId', undefined)
      } else {
        setProductType(-1)
        form.setFieldValue('productType', -1)
        let flag = false
        sceneTree?.forEach((item: { children: any[]; value: any }) => {
          item.children?.forEach((j) => {
            if (j.value === form.getFieldValue('productTypeId')) {
              form.setFieldValue('productTypeId', [item.value, form.getFieldValue('productTypeId')])
              flag = true
            }
          })
        })
        if (!flag) {
          form.setFieldValue('productTypeId', undefined)
        }
      }
    }
  }, [form, id, sceneTree, visible])
  useEffect(() => {
    if (visible && !id) {
      setProductType(-1)
      form.setFieldValue('productType', -1)
    }
  }, [form, id, visible])

  // 获取连接协议
  const { data: connectTypeOp } = useQuery(['connectTypeOp', nodeType], async () => {
    if (nodeType) {
      const res: any = await ModelApi.getDictItem({
        dictCode: connectMap[nodeType],
      })
      return res.data.map((item: any) => ({
        label: i18n.language === 'zh_CN' ? item.name : item.enName,
        value: item.code,
      }))
    }
  })

  //上传
  const [isUpdataOk, setIsUpdataOk] = useState(false)
  const [updata, setUpdata] = useState<any>()

  const beforeUpload = useCallback((file: any) => {
    console.log(file)
    const isLt500M = file.size < 500 * 1024 * 1024
    if (!isLt500M) {
      message.warning(t('$仅支持最大500M的文件上传$'))
      return false
    }

    //判断是否是json文件
    const name = file.name
    const isJson = name?.split('.')[name?.split('.')?.length - 1] === 'json'
    if (!isJson) {
      message.warning(t('$请上传json文件$'))
    }
    return isJson
  }, [])
  const handleCustomRequest = useCallback(
    async ({ file }) => {
      const content = await fileToText(file)
      const res: any = await ModelApi.importProductTsl({
        fileName: file?.name,
        content,
      })
      const { code, data } = res
      if (code !== 200) {
        return
      }
      form.setFieldsValue({
        ...data?.profile,
      })
      setUpdata(data)
      setNodeType(data?.profile?.nodeType)
      setConnectType(data?.profile?.productConnectType)
      setIsUpdataOk(true)

      //产品分类
      if (data?.profile?.productTypeId === 122150438665540) {
        setProductType(122150438665540)
        form.setFieldValue('productType', 122150438665540)
        form.setFieldValue('productTypeId', undefined)
      } else {
        setProductType(-1)
        form.setFieldValue('productType', -1)
        let flag = false
        sceneTree?.forEach((item: { children: any[]; value: any }) => {
          item.children?.forEach((j) => {
            if (j.value === data?.profile?.productTypeId) {
              form.setFieldValue('productTypeId', [item.value, data?.profile?.productTypeId])
              flag = true
            }
          })
        })
        if (!flag) {
          form.setFieldValue('productTypeId', undefined)
        }
      }
    },
    [form, sceneTree],
  )
  const onFormFinish = async (value: any) => {
    //导入
    if (isUpdataOk) {
      if (!updata) {
        message.warning(t('$请上传导入文件$'))
        return
      } else {
        //判断产品是否已经存在
        const ress: any = await ModelApi.existsProduct({
          key: updata?.profile?.productKey,
        })
        if (ress?.data) {
          modal.confirm({
            title: `${updata?.profile?.productName}（${updata?.profile?.productKey}）已存在，是否进行覆盖？`,
            onOk: async () => {
              const res: any = await ModelApi.importProduct({
                profile: updata.profile,
                properties: updata.properties,
                events: updata.events,
                services: updata.services,
                dynamicParams: updata.dynamicParams,
              })
              const { code } = res
              if (code !== 200) {
                return
              }
              importFinish?.()
            },
          })
        } else {
          //不存在直接上传
          const res: any = await ModelApi.importProduct({
            profile: updata.profile,
            properties: updata.properties,
            events: updata.events,
            services: updata.services,
            dynamicParams: updata.dynamicParams,
          })
          const { code } = res
          if (code !== 200) {
            return
          }
          importFinish?.()
        }
      }
    } else {
      //新增编辑
      if (!value.productKey) {
        delete value.productKey
      }
      if (id && !srcProductKey) {
        delete value.productKey
        delete value.nodeType
      }
      onFinish?.({
        ...value,
        id: srcProductKey ? undefined : id,
        srcProductKey,
        productType: undefined,
        productTypeId: value.productType === -1 ? value.productTypeId?.[1] : 122150438665540,
        productTypeName:
          value.productType === -1
            ? sceneTree
                ?.filter((item: { value: any }) => item.value === value.productTypeId?.[0])?.[0]
                ?.children?.filter((j: { value: any }) => j.value === value.productTypeId?.[1])?.[0]
                ?.label
            : t('$自定义分类$'),
      })
    }
  }
  useEffect(() => {
    if (!visible) {
      setIsUpdataOk(false)
      setUpdata(undefined)
    }
  }, [form, id, visible])
  const onKeyChange = useCallback(
    (e: any) => {
      //截取出英文、数字
      const reg = /[a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前12个字符
      const newValue = value.slice(0, 12)
      form.setFieldsValue({
        productKey: newValue,
      })
    },
    [form],
  )
  const onValidatorNameChange = useCallback(
    (e: any, key: string) => {
      //截取出支持中英文和数字及-（）/ . #
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9\.\-\/\#\(\（\)\）]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  const onValidatorChange = useCallback(
    (e: any, key: string) => {
      //截取出支持中英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  const onValidator = (_: any, value: string | any[]) => {
    //校验字数为12个字符
    if (value && value.length !== 12) {
      return Promise.reject(new Error(t('$长度固定为12字符$')))
    }
    return Promise.resolve()
  }
  return (
    <Modal
      open={visible}
      onOk={() => form.submit()}
      onCancel={onCancel}
      width={760}
      title={
        isImport
          ? t('$导入产品$')
          : srcProductKey
          ? t('$复制产品$')
          : !!id
          ? t('$编辑产品$')
          : t('$新增产品$')
      }
      confirmLoading={confirmLoading}
      bodyStyle={{
        padding: '40px 100px',
      }}
    >
      <Form form={form} onFinish={onFormFinish} layout="vertical">
        {isImport && (
          <Form.Item
            name="modelUploader"
            wrapperCol={{
              span: 24,
            }}
            label={t('$请上传导入文件$')}
            rules={[
              {
                required: true,
                message: t('$请上传导入文件$'),
              },
            ]}
          >
            <Upload
              className="model-uploader"
              beforeUpload={beforeUpload}
              customRequest={handleCustomRequest}
              listType="picture-card"
              showUploadList={false}
            >
              <Icon name="add" size={20} />
              &nbsp;{isUpdataOk ? t('$点击替换上传文件$') : t('$点击上传文件$')}
            </Upload>
          </Form.Item>
        )}

        <Form.Item
          name="productName"
          label={t('$名称$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入产品名称(支持中英文和数字及-（）/ . #)$')}
            maxLength={30}
            onBlur={(e) => onValidatorNameChange(e, 'productName')}
            showCount
            disabled={!!isImport}
          />
        </Form.Item>
        <Form.Item
          name="productKey"
          label={t('$编码$')}
          rules={[
            {
              validator: onValidator,
            },
          ]}
        >
          <Input
            placeholder={t('$请输入产品编码(仅支持英文和数字)$')}
            disabled={(!srcProductKey && !!id) || !!isImport}
            maxLength={12}
            onBlur={onKeyChange}
            showCount
          />
        </Form.Item>
        <Form.Item
          name="productType"
          label={t('$产品分类$')}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <RadioGroup
            name="radiogroup"
            value={productType}
            onChange={(e) => {
              setProductType(e.target.value)
            }}
            defaultValue={-1}
            disabled={!!isImport}
          >
            <Radio value={-1}>{t('$标准分类$')}</Radio>
            <Radio value={122150438665540}>{t('$自定义分类$')}</Radio>
          </RadioGroup>
        </Form.Item>
        {productType === -1 && (
          <Form.Item
            name="productTypeId"
            label=""
            rules={[
              {
                required: true,
                message: t('$请选择标准分类$'),
              },
            ]}
            style={{
              transform: 'translateY(-6px)',
              marginBottom: '16px',
            }}
          >
            <Cascader
              options={sceneTree}
              placeholder={t('$请选择标准分类$')}
              showSearch={{
                filter,
              }}
              allowClear={true}
              disabled={!!isImport}
              showCheckedStrategy={Cascader.SHOW_CHILD}
            />
          </Form.Item>
        )}
        <Form.Item
          name="nodeType"
          label={t('$节点类型$')}
          rules={[
            {
              required: true,
              message: t('$请选择节点类型$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择节点类型$')}
            options={ProductNodeTypeOpt}
            disabled={(!srcProductKey && !!id) || !!isImport}
            value={nodeType}
            allowClear
            showSearch
            optionFilterProp="label"
            onChange={(value) => {
              setNodeType(value)
              setConnectType(undefined)
              form.setFieldsValue({
                productConnectType: undefined,
              })
            }}
          />
        </Form.Item>
        <Form.Item name="productDataReportPeriod" label={t('$数据上报周期$')}>
          <Input
            placeholder={t('$请输入数据上报周期$')}
            maxLength={10}
            type="number"
            addonAfter={t('$秒$')}
            showCount
            onBlur={(e) => {
              const newValue = e.target.value?.slice(0, 10)
              form.setFieldsValue({
                productDataReportPeriod: newValue,
              })
            }}
            disabled={!!isImport}
          />
        </Form.Item>
        <Form.Item
          name="productConnectType"
          label={t('$连接协议$')}
          rules={[
            {
              required: true,
              message: t('$请选择连接协议$'),
            },
          ]}
        >
          <Select
            placeholder={t('$请选择连接协议$')}
            options={connectTypeOp}
            disabled={(!srcProductKey && !!id) || !!isImport}
            value={connectType}
            allowClear
            showSearch
            optionFilterProp="label"
            onChange={(value) => {
              setConnectType(value)
            }}
          />
        </Form.Item>
        {connectType === 'Other' && (
          <Form.Item
            name="productConnectTypeCustom"
            label={t('$自定义连接协议$')}
            rules={[
              {
                required: true,
                message: t('$请选择连接协议$'),
              },
            ]}
          >
            <Input
              placeholder={t('$请输入连接协议(仅支持中英文和数字)$')}
              maxLength={30}
              onBlur={(e) => onValidatorChange(e, 'productConnectTypeCustom')}
              disabled={(!srcProductKey && !!id) || !!isImport}
            />
          </Form.Item>
        )}
        <Form.Item name="tagIds" label={t('$标签$')}>
          <Select
            mode="multiple"
            allowClear
            style={{
              width: '100%',
            }}
            placeholder={t('$请选择产品标签$')}
            options={tagOption}
            showSearch
            optionFilterProp="label"
            disabled={!!isImport}
            onChange={(v) => {
              //最多选择的标签数是10个
              if (v.length > 10) {
                v.splice(v.length - 1, 1)
                message.error(t('$最多选择10个标签$'))
                form.setFieldsValue({
                  deviceTag: v,
                })
                return
              } else {
                form.setFieldsValue({
                  deviceTag: v,
                })
              }
            }}
          />
        </Form.Item>
        <Form.Item name="productManufacturer" label={t('$厂商$')}>
          <Input
            placeholder={t('$请输入厂商(仅支持中英文和数字)$')}
            maxLength={30}
            onBlur={(e) => onValidatorChange(e, 'productManufacturer')}
            disabled={!!isImport}
          />
        </Form.Item>
        <Form.Item name="productModel" label={t('$型号$')}>
          <Input placeholder={t('$请输入型号$')} maxLength={64} disabled={!!isImport} />
        </Form.Item>
        <Form.Item name="productDesc" label={t('$说明$')}>
          <Input.TextArea
            placeholder={t('$请输入产品说明$')}
            rows={4}
            maxLength={100}
            disabled={!!isImport}
          />
        </Form.Item>

        {isImport && (
          <Form.Item
            name="dynamicParams"
            label={
              <div>
                <span
                  style={{
                    marginRight: '6px',
                  }}
                >
                  {t('$动参配置$')}
                </span>
                <Tooltip placement="top" title={t('$若产品已存在，则动参不会覆盖$')} color={'#fff'}>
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
            <Table
              rowKey="identifier"
              columns={[
                {
                  key: 'name',
                  title: 'name',
                  ellipsis: true,
                },
                {
                  key: 'identifier',
                  title: 'identifier',
                  ellipsis: true,
                },
              ]}
              dataSource={updata?.dynamicParams || []}
              pagination={false}
            />
          </Form.Item>
        )}
      </Form>
    </Modal>
  )
}
export default AddModal
