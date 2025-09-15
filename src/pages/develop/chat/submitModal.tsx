/*
 * @Author: liuyue
 * @Date:  2024-03-14 16:32:29
 * @LastEditors: liuyue
 * @LastEditTime: 2024-04-24 09:51:09
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Modal } from '@components'
import type { RadioChangeEvent } from 'antd'
import { Space, Radio, Button, Input, message } from 'antd'
import styles from './submitModal.module.less'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { DeviceApi, ModelApi, PlugsApi } from '@/api/device'
import { useQuery } from '@tanstack/react-query'
import cx from 'classnames'
import { ChatApi } from '@/api/devlop'
const RadioGroup = Radio.Group
// import esprima from 'esprima'
import modal from 'antd/es/modal'
import { useTranslation } from 'react-i18next'
interface IP {
  visible: boolean
  onCancel?: () => void
  onFinish?: () => void
  code?: any
  typeCode: string
}
const SubmitModal: React.FC<IP> = ({ visible, onCancel, onFinish, code, typeCode }) => {
  const { t } = useTranslation('develop')
  //产品
  const [productKey, setProductKey] = useState()
  const [productName, setProductName] = useState()
  const [productIdentify, setProductIdentify] = useState<string>()
  const [isDeployPlugin, setIsDeployPlugin] = useState(false) //该产品是否存在已部署的插件

  const [searchVal, setSearchVal] = useState<string>()
  const [searchKey, setSearchKey] = useState<string>('')

  //调试
  const [type, setType] = useState('DECODE')
  const [codeInput, setcodeInput] = useState('')
  const [resultInput, setResuleInput] = useState('')
  const [pluginId, setPluginId] = useState()
  const [isDebuging, setIsDebuging] = useState(false)
  const [isDebugOk, setIsDebugOk] = useState(false)

  //脚本
  const [encodeScript, setEncodeScript] = useState()
  const [decodeScript, setDecodeScript] = useState()

  // //合并后得脚本
  // const [mergeCode, setMergeCode] = useState('')

  useEffect(() => {
    if (visible && typeCode) {
      setType(typeCode || 'DECODE')
    }
  }, [typeCode, visible])

  //产品
  const { data: productList } = useQuery(['productList'], async () => {
    const res = await DeviceApi.getProductPage({})
    return (
      res.data?.map((item: any) => ({
        label: item.productName,
        value: item.productKey,
      })) || []
    )
  })

  //产品搜索
  const productListShow = useMemo(() => {
    return productList?.filter((item) =>
      item.label?.toUpperCase()?.includes(searchKey?.toUpperCase()),
    )
  }, [productList, searchKey])
  useEffect(() => {
    if (visible && productList && productList?.length > 0) {
      setProductKey(productList?.[0]?.value)
      setProductName(productList?.[0]?.label)
    }
  }, [productList, visible])
  const onChangeProduct = useCallback(
    (e: RadioChangeEvent) => {
      setProductKey(e.target.value)
      const name = productList?.filter((item) => item.value === e.target.value)?.[0]?.label
      setProductName(name)
      setProductIdentify(undefined)
    },
    [productList],
  )
  const onChangeProductIdentify = useCallback((e: RadioChangeEvent) => {
    setProductIdentify(e.target.value)
  }, [])
  const handleModelData = useCallback((flag: string, data: any) => {
    return (
      data?.map((item: any) => {
        return {
          label: item?.name,
          value: flag + '-' + item?.identifier,
        }
      }) || []
    )
  }, [])

  //获取调试方式
  const { data: modelList } = useQuery(['modelPage', productKey], async () => {
    if (!productKey) {
      return {
        event: [],
        service: [],
        properties: [],
      }
    }
    const res: any = await ModelApi.getModelPage({
      productKey: productKey,
    })
    return {
      event: handleModelData('event', res?.data?.events) || [],
      service: handleModelData('service', res?.data?.services) || [],
      properties: res?.data?.properties || [],
    }
  })
  const submitAiChat = useCallback(async () => {
    if (!productKey || !code || !productIdentify || !type) return
    const res: any = await ChatApi.submitAiChat({
      productKey: productKey,
      code: code,
      type: type,
      productFunction: productIdentify?.split('-')?.[0],
      identify: productIdentify?.split('-')?.[1],
    })
    const { id, exampleContent } = res.data
    // const { id, pluginScript, exampleContent, isOverride } = res.data
    if (res.code === 200) {
      // if (!!isOverride) {
      //   console.log(pluginScript, 'pluginScript')
      //   console.log(code, 'AI')

      //   // console.log('esprima---', esprima, 'escodegen=======', escodegen, 'estraverse======', estraverse)
      //   //需要覆盖 将ai代码code
      //   //解析原始代码以产生抽象语法树（AST），然后使用estraverse.replace遍历和修改AST。当找到名为'decode'的函数声明时，我们用新的decode函数的AST替换它。然后，我们使用escodegen.generate将修改后的AST转换回源代码。
      //   // @ts-ignore
      //   const ast = window.esprima.parseScript(pluginScript)

      //   estraverse.replace(ast, {
      //     // @ts-ignore
      //     enter: function (node: { type: string; id: { name: string } }, parent: any) {
      //       if (node.type === 'FunctionDeclaration' && node.id.name === type.toLocaleLowerCase()) {
      //         // @ts-ignore
      //         const newAst = esprima.parseScript(code).body[0]

      //         console.log(newAst, 'newAst')

      //         return newAst
      //       }
      //     },
      //   })

      //   const newCode = escodegen.generate(ast)
      //   console.log(newCode, 'newCode')

      //   setMergeCode(newCode)
      // } else {
      //   //不需要覆盖 pluginScript不为空则为原本插件脚本 为空说明是新增则为AI得代码
      //   const newCode = pluginScript || code
      //   console.log(newCode, pluginScript, code, '2222')
      //   setMergeCode(newCode)
      // }
      setcodeInput(exampleContent)
      setPluginId(id)
      setIsDebuging(true)
      setEncodeScript(res.data?.encodeScript)
      setDecodeScript(res.data?.decodeScript)
    }
  }, [code, productIdentify, productKey, type])
  const onGotoDebug = useCallback(async () => {
    if (!productKey) return
    const res: any = await ChatApi.isDeployPlugin({
      productKey: productKey,
    })
    setIsDeployPlugin(res?.data)
    if (res?.code === 200 && !!res?.data) {
      modal.confirm({
        title: t('$该产品存在已部署的插件，是否进行覆盖？$'),
        onOk: () => {
          submitAiChat()
        },
      })
    }
    if (res?.code === 200 && !res?.data) {
      submitAiChat()
    }
  }, [productKey, submitAiChat])
  const onGotoModel = useCallback(() => {
    setIsDebuging(false)
    setIsDebugOk(false)
    setcodeInput('')
    setResuleInput('')
  }, [])
  const jsonToHex = useCallback((str: any) => {
    const re = /[\u4E00-\u9FA5]/
    const ar = []
    for (let i = 0; i < str.length; i++) {
      let a = ''
      if (re.test(str.charAt(i))) {
        // 中文
        a = encodeURI(str.charAt(i)).replace(/%/g, '')
      } else {
        a = str.charCodeAt(i).toString(16)
      }
      ar.push(a)
    }
    const strs = ar.join('')
    return strs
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

  //调试
  const onDebugPlugin = useCallback(async () => {
    if (!pluginId || !codeInput) return
    if (!isJSON(codeInput)) {
      message.error(t('$输入参数需为json格式字符串$'))
      return
    }
    let inputVal = codeInput
    if (type === 'DECODE') {
      //解码需为hex字符串
      inputVal = jsonToHex(codeInput)
    }
    const param = {
      id: pluginId,
      encodeScript: encodeScript,
      decodeScript: decodeScript,
      type,
      encodeInput: type === 'ENCODE' ? inputVal : undefined,
      decodeInput: type === 'DECODE' ? inputVal : undefined,
    }
    const res: any = await PlugsApi.debugTag(param)
    if (res.code === 200) {
      setResuleInput(res.data)
      setIsDebugOk(true)
    } else {
      setResuleInput('')
      setIsDebugOk(false)
    }
  }, [codeInput, decodeScript, encodeScript, isJSON, jsonToHex, pluginId, type])

  //部署
  const onDeployPlugin = useCallback(async () => {
    if (!isDebugOk || !pluginId || !codeInput) return
    const param = {
      id: pluginId,
      encodeScript: encodeScript,
      decodeScript: decodeScript,
    }
    const res: any = await PlugsApi.deployTag(param)
    if (res.code === 200) {
      onFinish?.()
    }
  }, [codeInput, decodeScript, encodeScript, isDebugOk, onFinish, pluginId])
  useEffect(() => {
    if (!visible) {
      setIsDebuging(false)
      setIsDebugOk(false)
      setcodeInput('')
      setResuleInput('')
      setProductKey(undefined)
      setProductName(undefined)
      setProductIdentify(undefined)
      setSearchVal('')
      setSearchKey('')
      setPluginId(undefined)
      setIsDeployPlugin(false)
    }
  }, [visible])
  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={1000}
      title={t('$生成插件$')}
      bodyStyle={{
        padding: '40px 100px',
      }}
      footer={
        isDebuging ? (
          <div>
            <Button key="back" onClick={onGotoModel}>
              {t('$返回$')}
            </Button>
            <Button
              className="ant-btn ant-btn-primary"
              disabled={!codeInput}
              onClick={onDebugPlugin}
            >
              {t('$调试$')}
            </Button>
            <Button
              className="ant-btn ant-btn-primary"
              disabled={!isDebugOk}
              onClick={onDeployPlugin}
            >
              {t('$部署$')}
            </Button>
          </div>
        ) : (
          <div>
            <Button onClick={onCancel}>{t('$取消$')}</Button>
            <Button
              className="ant-btn ant-btn-primary"
              onClick={onGotoDebug}
              disabled={!productIdentify || !productKey || !type}
            >
              {t('$确定$')}
            </Button>
          </div>
        )
      }
    >
      <div className={styles.tip}>
        {t('$提示：您即将生成及调试产品对应的插件，请选择需要生成插件的产品及需要调试的产品功能$')}
      </div>
      {!isDebuging && (
        <div className={styles.basic}>
          <div className={styles.product}>
            <div className={styles.title}>{t('$选择产品$')}</div>
            <Input.Search
              value={searchVal}
              onSearch={(v) => setSearchKey(v)}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder={t('$请输入产品名称$')}
              style={{
                width: '100%',
                marginBottom: '16px',
              }}
              maxLength={30}
              allowClear
            />
            <div className={styles.productList}>
              <RadioGroup name="codeType" value={productKey} onChange={onChangeProduct}>
                <Space direction="vertical">
                  {productListShow?.map((item) => {
                    return (
                      <Radio value={item.value} key={item.value}>
                        {item.label}
                      </Radio>
                    )
                  })}
                </Space>
              </RadioGroup>
            </div>
          </div>
          <div className={styles.attribute}>
            <div className={styles.title}>{t('$选择调试方式$')}</div>
            <div className={styles.modelList}>
              <RadioGroup
                name="codeType"
                value={productIdentify}
                onChange={onChangeProductIdentify}
              >
                <div className={styles.subtitle}>{t('$服务$')}</div>
                {modelList?.service?.length > 0 && (
                  <Space direction="vertical">
                    {modelList?.service?.map((item: any) => {
                      return (
                        <Radio value={item.value} key={item.value}>
                          {item.label}
                        </Radio>
                      )
                    })}
                  </Space>
                )}
                {modelList?.service?.length === 0 && (
                  <div className={styles.nodata}>
                    <div className={styles.icon} />
                    {t('$暂无服务$')}
                  </div>
                )}

                <div className={styles.subtitle}>{t('$事件$')}</div>
                {modelList?.event?.length > 0 && (
                  <Space direction="vertical">
                    {modelList?.event?.map((item: any) => {
                      return (
                        <Radio value={item.value} key={item.value}>
                          {item.label}
                        </Radio>
                      )
                    })}
                  </Space>
                )}
                {modelList?.event?.length === 0 && (
                  <div className={styles.nodata}>
                    <div className={styles.icon} />
                    {t('$暂无事件$')}
                  </div>
                )}

                <div className={styles.subtitle}>{t('$属性$')}</div>
                {modelList?.properties?.length > 0 && (
                  <Radio value={'params-all'}>{t('$全部属性$')}</Radio>
                )}
                {modelList?.properties?.length === 0 && (
                  <div className={styles.nodata}>
                    <div className={styles.icon} />
                    {t('$暂无属性$')}
                  </div>
                )}
              </RadioGroup>
            </div>
          </div>

          <div className={styles.type}>
            <div className={styles.title}>{t('$选择调试功能$')}</div>
            <RadioGroup
              name="codeType"
              value={type}
              onChange={(e: RadioChangeEvent) => {
                setType(e.target.value)
              }}
              disabled={!!typeCode}
            >
              <Space direction="vertical">
                <Radio value={'ENCODE'}>{t('$编码$')}</Radio>
                <Radio value={'DECODE'}>{t('$解码$')}</Radio>
              </Space>
            </RadioGroup>
          </div>
        </div>
      )}

      {isDebuging && (
        <div className={styles.debug}>
          <div className={styles.title}>
            {type === 'ENCODE' ? t('$编码调试数据$') : t('$解码调试数据$')}
          </div>
          <Input.TextArea
            placeholder={t('$输入json字符串$')}
            rows={8}
            value={codeInput}
            onChange={(e) => {
              setcodeInput(e?.target?.value)
              setResuleInput('')
              setIsDebugOk(false)
            }}
          />
          <div className={cx(styles.title, styles.twoTitle)}>{t('$调试结果$')}</div>
          <Input.TextArea
            placeholder={t('$调试结果$')}
            rows={8}
            readOnly
            value={resultInput}
            onChange={(e) => {
              setResuleInput(e?.target?.value)
            }}
          />
        </div>
      )}
    </Modal>
  )
}
export default SubmitModal
