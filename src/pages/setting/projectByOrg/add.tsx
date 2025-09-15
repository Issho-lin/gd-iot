/*
 * @Author: linqibin
 * @Date: 2023-05-11 15:11:01
 * @LastEditors: liuyue
 * @LastEditTime: 2024-09-09 17:26:12
 * @Description: 项目新增编辑
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { useState, useEffect, useCallback } from 'react'
import { Modal } from '@components'
import type { FormInstance } from 'antd'
import { Form, Input, Select, TreeSelect, Cascader } from 'antd'
import { withAMap } from '@/hoc'
import { projectTypeOptions } from './const'
import { useQuery } from '@tanstack/react-query'
import { ProjectByOrgApi } from '@/api/setting'
import { buildOrgTree } from '@/utils/tree'
import useArea from '@/hooks/useArea'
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
  const [projectType, setProjectType] = useState()

  // 获取列表
  const { data: treeData } = useQuery(['orgTree'], async () => {
    const res = await ProjectByOrgApi.getOrgTree()
    const { code, data } = res
    if (code === 200 && data) {
      return buildOrgTree(data)
    }
    return []
  })

  // 获取区域下拉树
  // const { data: areaTree } = useArea(['areaTree'])
  // const [region, setRegion] = useState<
  //   {
  //     key: number
  //     title: string
  //   }[]
  // >([])
  // useEffect(() => {
  //   if (visible) {
  //     const info = form?.getFieldValue('regionInfo')
  //     setRegion(info)
  //   }
  // }, [form, visible])

  //  关闭弹窗重置表单
  useEffect(() => {
    if (!visible) {
      form.resetFields()
      setProjectType(undefined)
    } else {
      setProjectType(form.getFieldValue('sourceType'))
    }
  }, [form, visible])

  // 表单提交
  const onFinish = (value: any) => {
    if (projectType === 'IOT') {
      // const [province, city, district] = region
      onSubmit?.({
        ...value,
        // provinceCode: province?.key,
        // province: province?.title,
        // cityCode: city?.key,
        // city: city?.title,
        // district_code: district?.key,
        // district: district?.title,
        // region: undefined,
      })
    } else {
      onSubmit?.({
        ...value,
      })
    }
  }
  const onValidatorChange = useCallback(
    (e: any, key: string, max?: number) => {
      //截取出中文、英文和数字
      const reg = /[\u4e00-\u9fa5a-zA-Z0-9]/g
      const value = e.target.value?.match(reg)?.join('') || ''
      //截取前30个字符
      const newValue = value.slice(0, max || 30)
      form.setFieldsValue({
        [key]: newValue,
      })
    },
    [form],
  )
  // const onChangeRegion = useCallback(
  //   (e: any, item: any) => {
  //     setRegion(item)
  //     form?.setFieldsValue({
  //       ...form?.getFieldsValue(true),
  //       street: '',
  //     })
  //   },
  //   [form],
  // )
  return (
    <>
      <Modal
        open={visible}
        onCancel={onCancel}
        onOk={() => form.submit()}
        width={900}
        title={projectId ? t('$编辑项目$') : t('$新增项目$')}
        confirmLoading={confirmLoading}
        forceRender
      >
        <Form
          form={form}
          labelCol={{
            span: 5,
          }}
          wrapperCol={{
            span: 17,
          }}
          onFinish={onFinish}
        >
          <Form.Item
            name="sourceType"
            label={t('$项目类型$')}
            rules={[
              {
                required: true,
                message: t('$请选择项目类型$'),
              },
            ]}
          >
            <Select
              placeholder={t('$请选择项目类型$')}
              options={projectTypeOptions}
              value={projectType}
              onChange={(value) => {
                setProjectType(value)
              }}
              disabled={!!projectId}
              allowClear
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
          {projectType === 'IOT' && (
            <>
              <Form.Item
                name="orgId"
                label={t('$项目组织$')}
                rules={[
                  {
                    required: true,
                    message: t('$请选择项目组织$'),
                  },
                ]}
              >
                <TreeSelect
                  showSearch
                  style={{
                    width: '100%',
                  }}
                  dropdownStyle={{
                    maxHeight: 400,
                    overflow: 'auto',
                  }}
                  placeholder={t('$请选择项目组织$')}
                  allowClear
                  treeDefaultExpandAll
                  treeData={treeData}
                />
              </Form.Item>

              <Form.Item
                name="projectName"
                label={t('$项目名称$')}
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input
                  placeholder={t('$请输入项目名称$')}
                  maxLength={30}
                  onBlur={(e) => onValidatorChange(e, 'productName')}
                  showCount
                />
              </Form.Item>

              {/* <Form.Item
                label={t('$项目地址$')}
                required
                labelCol={{
                  span: 5,
                }}
                wrapperCol={{
                  span: 17,
                }}
              >
                <Form.Item
                  name="region"
                  noStyle
                  rules={[
                    {
                      required: true,
                      message: t('$请选择省市区$'),
                    },
                  ]}
                >
                  <Cascader
                    fieldNames={{
                      label: 'title',
                      value: 'title',
                      children: 'children',
                    }}
                    options={areaTree}
                    placeholder={t('$请选择项目省市区$')}
                    allowClear={false}
                    style={{
                      width: 200,
                      marginRight: 10,
                    }}
                    onChange={onChangeRegion}
                  />
                </Form.Item>
                <Form.Item
                  name="street"
                  noStyle
                  rules={[
                    {
                      required: true,
                      message: t('$请输入详细地址$'),
                    },
                  ]}
                >
                  <Input
                    placeholder={t('$请输入详细地址$')}
                    style={{
                      width: 'calc(95% - 185px)',
                    }}
                    maxLength={30}
                    onBlur={(e) => onValidatorChange(e, 'productName')}
                  />
                </Form.Item>
              </Form.Item> */}

              <Form.Item
                name="street"
                label={t('$项目详细地址$')}
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input
                  placeholder={t('$请输入详细地址$')}
                  // style={{
                  //   width: 'calc(95% - 185px)',
                  // }}
                  maxLength={30}
                  onBlur={(e) => onValidatorChange(e, 'productName')}
                />
              </Form.Item>

              <Form.Item
                label={t('$项目联系人$')}
                rules={[
                  {
                    required: false,
                  },
                ]}
                labelCol={{
                  span: 5,
                }}
                wrapperCol={{
                  span: 17,
                }}
              >
                <Form.Item
                  name="managerName"
                  noStyle
                  rules={[
                    {
                      required: false,
                    },
                  ]}
                  labelCol={{
                    span: 5,
                  }}
                  wrapperCol={{
                    span: 17,
                  }}
                >
                  <Input
                    placeholder={t('$请输入项目联系人$')}
                    maxLength={10}
                    onBlur={(e) => onValidatorChange(e, 'productName', 10)}
                    style={{
                      width: 200,
                      marginRight: 10,
                    }}
                    showCount
                  />
                </Form.Item>
                <Form.Item
                  name="telephone"
                  label={t('$联系方式$')}
                  rules={[
                    {
                      required: false,
                    },
                  ]}
                  labelCol={{
                    span: 9,
                  }}
                  wrapperCol={{
                    span: 13,
                  }}
                  style={{
                    display: 'inline-block',
                  }}
                >
                  <Input
                    placeholder={t('$请输入联系方式$')}
                    maxLength={30}
                    onBlur={(e) => onValidatorChange(e, 'productName')}
                    style={{
                      width: 246,
                    }}
                    showCount
                  />
                </Form.Item>
              </Form.Item>

              <Form.Item
                label={t('$说明$')}
                name="remarks"
                labelCol={{
                  span: 5,
                }}
                wrapperCol={{
                  span: 17,
                }}
                style={{
                  transform: 'translateY(-20px)',
                }}
              >
                <Input.TextArea rows={6} placeholder={t('$请输入说明$')} />
              </Form.Item>
            </>
          )}

          {projectType === 'GEMDALE_CLOUD' && (
            <>
              <Form.Item
                name="projectCode"
                label={t('$项目编码$')}
                rules={[
                  {
                    required: true,
                  },
                ]}
              >
                <Input
                  placeholder={t('$请输入项目编码$')}
                  maxLength={30}
                  onBlur={(e) => onValidatorChange(e, 'productName')}
                  showCount
                  disabled={!!projectId}
                />
              </Form.Item>

              <Form.Item
                name="orgId"
                label={t('$项目组织$')}
                rules={[
                  {
                    required: true,
                    message: t('$请选择项目组织$'),
                  },
                ]}
              >
                <TreeSelect
                  showSearch
                  style={{
                    width: '100%',
                  }}
                  dropdownStyle={{
                    maxHeight: 400,
                    overflow: 'auto',
                  }}
                  placeholder={t('$请选择项目组织$')}
                  allowClear
                  treeDefaultExpandAll
                  treeData={treeData}
                />
              </Form.Item>

              <Form.Item
                label={t('$说明$')}
                name="remarks"
                labelCol={{
                  span: 5,
                }}
                wrapperCol={{
                  span: 17,
                }}
              >
                <Input.TextArea rows={6} placeholder={t('$请输入说明$')} />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </>
  )
}
export default withAMap(AddModal)
