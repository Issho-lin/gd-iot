/*
 * @Author:liuyue
 * @Date:  2023-10-11 12:31:20
 * @LastEditors: liuyue
 * @LastEditTime: 2023-10-17 10:36:50
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import LayoutWithTop from '@/layouts/withTop'
import { Button, Icon, Title } from '@components'
import type { FormInstance } from 'antd'
import { Radio, Tooltip, message } from 'antd'
import { Space } from 'antd'
import { Form, Input } from 'antd'
import { useProduct } from '@hooks'
import styles from './add.module.less'
import { useContext, useEffect } from 'react'
import { Context } from './context'
import { RegExps } from '@/utils/regexp'
import Cleans from './cleans'
import Repears from './repears'
import type { ActiveStatus } from '@/constans/status'
import { CleansValidator, RepearsValiator } from './validator'
import { useTranslation } from 'react-i18next'
interface IP {
  form: FormInstance
  onSubmit: (value: any) => void
  onCancel?: () => void
  status?: `${ActiveStatus}`
  confirmLoading: boolean
  isView: boolean
}
const AddCleansing: React.FC<IP> = ({ form, onSubmit, onCancel, confirmLoading, isView }) => {
  const { t } = useTranslation('engine')
  const { cleanId } = useContext(Context)
  const { data: productList } = useProduct(['productList'])
  const onFinish = (value: any) => {
    console.log(value, 'value')
    const { cleanList, repearList } = value
    if (
      cleanList?.filter((item: { clean: any }) => !!item.clean)?.length === 0 &&
      repearList?.filter((item: { repear: any }) => !!item.repear)?.length === 0
    ) {
      message.warning(t('$数据清洗和数据去重需配置一项$'))
      return
    }
    const conditionRequestList: any[] = []
    if (cleanList?.filter((item: { clean: any }) => !!item.clean)?.length !== 0) {
      cleanList.forEach((c: any) => {
        conditionRequestList.push({
          ...c?.clean,
          ...c?.clean?.propertyFilter,
          propertyFilter: undefined,
          cleanType: 'CLEAN',
        })
      })
    }
    if (repearList?.filter((item: { repear: any }) => !!item.repear)?.length !== 0) {
      repearList.forEach((r: any) => {
        conditionRequestList.push({
          ...r.repear,
          cleanType: 'REPEAT',
        })
      })
    }
    const params = {
      ...value,
      cleanList: undefined,
      repearList: undefined,
      conditionRequestList: conditionRequestList,
      cleanId,
    }
    onSubmit?.(params)
  }
  useEffect(() => {
    if (!cleanId) {
      form.setFieldsValue({
        cleanStrategy: 'AND',
      })
    }
  }, [cleanId, form])
  return (
    <LayoutWithTop
      top={
        <Title
          text={`${isView ? t('$查看$') : cleanId ? t('$编辑$') : t('$新增$')}${t(
            '$数据清洗规则$',
          )}`}
        >
          <Space>
            <Button onClick={onCancel}>{t('$取消$')}</Button>
            <Button
              type="primary"
              loading={confirmLoading}
              onClick={() => {
                form.submit()
              }}
            >
              {t('$保存$')}
            </Button>
          </Space>
        </Title>
      }
    >
      <Form
        labelCol={{
          span: 5,
        }}
        form={form}
        wrapperCol={{
          span: 15,
        }}
        colon={false}
        onFinish={onFinish}
        disabled={isView}
        className={styles.cleansingForm}
      >
        <Form.Item
          label={t('$数据清洗规则名称$')}
          name="dataCleanName"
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
          <Input
            placeholder={t('$请输入数据清洗规则名称（仅支持中英文、数字）$')}
            maxLength={64}
            showCount
          />
        </Form.Item>
        <Form.Item
          label={t('$说明$')}
          name="remark"
          rules={[
            {
              pattern: RegExps.cnEnNum,
              message: t('$仅支持中英文、数字$'),
            },
          ]}
        >
          <Input.TextArea
            placeholder={t('$请输入数据清洗规则说明（仅支持中英文、数字）$')}
            rows={4}
            maxLength={100}
            showCount
          />
        </Form.Item>
        <Form.Item
          label={
            <div>
              <span
                style={{
                  marginRight: '6px',
                }}
              >
                {t('$数据清洗$')}
              </span>
              <Tooltip placement="top" title={t('$仅满足条件的数据上报给应用$')} color={'#fff'}>
                <div
                  style={{
                    display: 'inline-block',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={16} name={'wenhao'} color={'##5A5A68'} />
                </div>
              </Tooltip>
            </div>
          }
          name="cleanStrategy"
          colon={false}
        >
          <Radio.Group defaultValue={'AND'}>
            <Radio value={'AND'}>{t('$满足所有条件$')}</Radio>
            <Radio value={'OR'}>{t('$逐一清洗$')}</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.List name="cleanList" initialValue={[{}]}>
          {(fields, { add, remove }) => {
            return (
              <>
                {fields.map(({ key, name, ...rest }) => (
                  <Form.Item key={key} label={<span />}>
                    <Form.Item
                      {...rest}
                      key={key}
                      name={[name, 'clean']}
                      noStyle
                      rules={[
                        {
                          validator: CleansValidator,
                        },
                      ]}
                    >
                      <Cleans isView={isView} productList={productList} />
                    </Form.Item>
                    <Button className={styles.remove} type="link" onClick={() => remove(name)}>
                      {t('$删除$')}
                    </Button>
                  </Form.Item>
                ))}
                <Form.Item label={<span />} colon={false}>
                  <Button
                    type="dashed"
                    dashedPrimary
                    icon="add"
                    style={{
                      minWidth: 195,
                    }}
                    onClick={() => add()}
                  >
                    {t('$新增数据清洗条件$')}
                  </Button>
                </Form.Item>
              </>
            )
          }}
        </Form.List>
        <Form.List name="repearList" initialValue={[{}]}>
          {(fields, { add, remove }) => {
            return (
              <>
                {fields.map(({ key, name, ...rest }, index) => (
                  <Form.Item
                    key={key}
                    label={
                      <div
                        style={{
                          opacity: index > 0 ? 0 : 1,
                        }}
                      >
                        <span
                          style={{
                            marginRight: '6px',
                          }}
                        >
                          {t('$数据去重$')}
                        </span>
                        <Tooltip
                          placement="top"
                          title={t('$连续重复的数据仅保留第一次上报的数据$')}
                          color={'#fff'}
                        >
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
                    <Form.Item
                      {...rest}
                      key={key}
                      name={[name, 'repear']}
                      noStyle
                      rules={[
                        {
                          validator: RepearsValiator,
                        },
                      ]}
                    >
                      <Repears isView={isView} productList={productList} />
                    </Form.Item>
                    <Button className={styles.remove} type="link" onClick={() => remove(name)}>
                      {t('$删除$')}
                    </Button>
                  </Form.Item>
                ))}
                <Form.Item label={<span />} colon={false}>
                  <Button
                    type="dashed"
                    dashedPrimary
                    icon="add"
                    style={{
                      minWidth: 195,
                    }}
                    onClick={() => add()}
                  >
                    {t('$新增数据去重条件$')}
                  </Button>
                </Form.Item>
              </>
            )
          }}
        </Form.List>
      </Form>
    </LayoutWithTop>
  )
}
export default AddCleansing
