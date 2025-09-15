/*
 * @Author:liuyue
 * @Date:   2023-10-23 10:36:50
 * @LastEditors: liuyue
 * @LastEditTime: 2024-03-18 14:57:07
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import { Button, Icon, Title } from '@components'
import type { FormInstance, RadioChangeEvent } from 'antd'
import { Input, Radio, Space, Tooltip, message } from 'antd'
import cx from 'classnames'
import styles from './addCavas.module.less'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import G6 from '@antv/g6'
import Code from '@/components/code'
import { datas, decode, encode } from './const'
import { PlugsApi } from '@/api/device'
import dayjs from 'dayjs'
const RadioGroup = Radio.Group
import { useTranslation } from 'react-i18next'
const nodeExtraAttrs = {
  nomal: {
    fill: '#F4F8FF',
    cursor: 'pointer',
    stroke: 'none',
    shadowColor: '#67A5F9',
    shadowBlur: 20,
    shadowOffsetX: 1,
    shadowOffsetY: 1,
  },
  disable: {
    fill: '#F5F5F5',
    cursor: 'not-allowed',
    stroke: 'none',
    shadowColor: '#A8A8A8',
    shadowBlur: 20,
    shadowOffsetX: 1,
    shadowOffsetY: 1,
  },
  selected: {
    fill: '#67A5F9',
    cursor: 'pointer',
    stroke: '#67A5F9',
    shadowColor: '#67A5F9',
    shadowBlur: 10,
    shadowOffsetX: 1,
    shadowOffsetY: 1,
  },
}
interface IP {
  form: FormInstance
  onSubmit: (v: any) => void
  onCancel?: () => void
  isView: boolean
  isAdd: boolean
  productList?: any[]
  updataPage?: () => void
  showModal: boolean
  id: number | undefined
}
const AddCavasModal: React.FC<IP> = ({
  form,
  onSubmit,
  onCancel,
  isView,
  isAdd,
  productList,
  updataPage,
  showModal,
  id,
}) => {
  const { t } = useTranslation('device')
  //产品
  const [productKey, setProductKey] = useState()
  const [productName, setProductName] = useState()
  const [searchVal, setSearchVal] = useState<string>()
  const [searchKey, setSearchKey] = useState<string>('')

  //脚本
  const [saveScriptTs, setSaveScriptTs] = useState()
  const [encodeScriptCode, setEncodeScriptCode] = useState('')
  const [encodeScriptData, setEncodeScriptData] = useState('')
  const [decodeScriptCode, setDecodeScriptCode] = useState('')
  const [decodeScriptData, setDecodeScriptData] = useState('')

  //调试
  const [isDebugOk, setIsDebugOk] = useState(false)
  const [type, setType] = useState('DECODE')
  const [codeInput, setcodeInput] = useState('')
  const [resultInput, setResuleInput] = useState('')

  //画布
  const ref = useRef<HTMLSpanElement>(null)
  const [graph, setGraph] = useState<any>()
  const [selectNode, setSelectNode] = useState<any>()

  //画布流程图
  const updataLabelCfg = useCallback(
    (node: any, status: string) => {
      graph?.updateItem(node, {
        labelCfg: {
          style: {
            fill: status === 'nomal' ? '#67A5F9' : status === 'selected' ? '#608ADD' : '#A8A8A8',
          },
        },
      })
    },
    [graph],
  )
  useEffect(() => {
    if (showModal) {
      G6.registerNode(
        'node',
        {
          draw: function drawShape(cfg, group) {
            console.log(cfg, group, 'cfg, group')
            const rect = group?.addShape('rect', {
              attrs: {
                x: -100,
                y: -25,
                width: 200,
                height: 50,
                radius: 4,
                fill: '#F4F8FF',
                fillOpacity: 1,
                cursor: 'pointer',
              },
            })
            return rect
          },
          // 设置状态
          setState: function setState(name, value, item) {
            const group = item?.getContainer()
            const shape = group?.get('children')[0] // 顺序根据 draw 时确定

            const states = item?._cfg?.states
            if (name === 'selected') {
              if (value) {
                shape.attr(nodeExtraAttrs.selected)
              } else {
                if (states?.includes('disable')) {
                  shape.attr(nodeExtraAttrs.disable)
                } else {
                  shape.attr(nodeExtraAttrs.nomal)
                }
              }
            }
            if (name === 'disable') {
              if (value) {
                shape.attr(nodeExtraAttrs.disable)
              } else {
                if (states?.includes('selected')) {
                  shape.attr(nodeExtraAttrs.selected)
                } else {
                  shape.attr(nodeExtraAttrs.nomal)
                }
              }
            }
            if (name === 'nomal') {
              shape.attr(nodeExtraAttrs.nomal)
            }
          },
          getAnchorPoints: function getAnchorPoints() {
            return [
              [0.5, 0],
              [0.5, 1],
            ]
          },
        },
        'single-shape',
      )
      setGraph(
        new G6.Graph({
          container: 'mountNode',
          width: ref.current?.parentNode?.clientWidth || 1000,
          height: ref.current?.parentNode?.clientHeight || 646,
          renderer: 'svg',
          fitView: true,
          //超出适配
          fitViewPadding: [36, 0, 36, 0],
          //页面留白宽度
          layout: {
            type: 'dagre',
            rankdir: 'TB',
            align: 'DR',
            ranksep: 18,
          },
          modes: {
            default: ['drag-canvas'],
          },
          defaultNode: {
            type: 'modelRect',
            x: -125,
            y: -27,
            size: [250, 54],
            radius: 4,
            fill: '#F4F8FF',
            fillOpacity: 1,
            cursor: 'pointer',
            labelCfg: {
              style: {
                fill: '#67A5F9',
                fontSize: 16,
              },
            },
            anchorPoints: [
              [0.5, 0],
              [0.5, 1],
            ],
            preRect: {
              show: false,
              width: 2,
            },
            style: {
              fill: '#fff',
              cursor: 'pointer',
              stroke: 'rgb(105, 192, 255)',
            },
            logoIcon: {
              show: true,
              width: 18,
              height: 18,
            },
            stateStyles: {
              nomal: {
                fill: '#fff',
                cursor: 'pointer',
                stroke: 'rgb(105, 192, 255)',
              },
              selected: {
                fill: '#F4F8FF',
                cursor: 'pointer',
                stroke: '#608ADD',
              },
              disable: {
                fill: '#F5F5F5',
                cursor: 'not-allowed',
                stroke: 'rgba(217, 217, 217, 0.6)',
                stateIcon: {
                  show: false,
                },
              },
            },
          },
          defaultEdge: {
            shape: 'polyline',
            style: {
              endArrow: {
                path: 'M 6,0 L -6,-6 L -6,6 Z',
                d: 6,
              },
              lineWidth: 1,
              stroke: '#9FD4FB',
              fill: '#9FD4FB',
            },
          },
        }),
      )
    } else {
      setGraph(undefined)
    }
  }, [showModal])
  useEffect(() => {
    if (graph) {
      if (showModal) {
        graph?.data(datas)
        graph?.render()
        graph.refresh()
        const item1 = graph.findById('product')
        const item2 = graph.findById('script')
        const item3 = graph.findById('type')
        const item4 = graph.findById('code')

        //节点点击事件
        graph?.on('node:click', function (evt: { item: any; target: any }) {
          const ids = evt.item?._cfg?.id
          const states = evt.item?._cfg?.states
          const node = evt.item
          console.log(states, 'states')
          if (ids === 'begin' || ids === 'end' || states.includes('disable')) return
          setSelectNode((p: any) => (p !== ids ? ids : undefined))
          if (node.hasState('selected')) {
            graph.setItemState(node, 'selected', false)
            updataLabelCfg(node, 'nomal')
          } else {
            const ary = [item1, item2, item3, item4]
            ary?.forEach((nodeItem) => {
              graph.setItemState(nodeItem, 'selected', false)
              const nodeStatus = nodeItem?._cfg?.states
              console.log(nodeStatus, 'nodeStatus')
              if (nodeStatus.includes('disable')) {
                updataLabelCfg(nodeItem, 'disable')
              } else {
                updataLabelCfg(nodeItem, 'nomal')
              }
            })
            graph.setItemState(node, 'selected', true)
            updataLabelCfg(node, 'selected')
          }
          setcodeInput('')
          setResuleInput('')
          setIsDebugOk(false)
          setSearchVal('')
          setSearchKey('')
          setTimeout(() => {
            graph.changeSize(
              ref.current?.parentNode?.clientWidth,
              ref.current?.parentNode?.clientHeight,
            )
            // todo 将图移动到画布中心位置
            graph.fitCenter()
          }, 20)
        })

        //画布宽高适配
        setTimeout(() => {
          // todo 浏览器窗口发生变化时
          window.onresize = function () {
            // todo 获取div parentContent 的宽度和高度
            graph.changeSize(
              ref.current?.parentNode?.clientWidth,
              ref.current?.parentNode?.clientHeight,
            )
            // todo 将图移动到画布中心位置
            graph.fitCenter()
          }
        }, 20)

        //画布点击事件
        graph?.on('canvas:click', function () {
          setSelectNode(undefined)
          const ary = [item1, item2, item3, item4]
          ary?.forEach((nodeItem) => {
            graph.setItemState(nodeItem, 'selected', false)
            const nodeStatus = nodeItem?._cfg?.states
            if (nodeStatus.includes('disable')) {
              updataLabelCfg(nodeItem, 'disable')
            } else {
              updataLabelCfg(nodeItem, 'nomal')
            }
          })
          setcodeInput('')
          setResuleInput('')
          setIsDebugOk(false)
          setSearchVal('')
          setSearchKey('')
          setTimeout(() => {
            graph.changeSize(
              ref.current?.parentNode?.clientWidth,
              ref.current?.parentNode?.clientHeight,
            )
            // todo 将图移动到画布中心位置
            graph.fitCenter()
          }, 20)
        })
      } else {
        graph?.destroy()
      }
    }
  }, [graph, showModal, updataLabelCfg])
  useEffect(() => {
    if (!selectNode) {
      //关闭配置区得时候更新脚本为最新输入值
      setEncodeScriptCode(encodeScriptData)
      setDecodeScriptCode(decodeScriptData)
    }
  }, [decodeScriptData, encodeScriptData, selectNode])
  useEffect(() => {
    if (graph && showModal) {
      const item1 = graph.findById('product')
      const item2 = graph.findById('script')
      const item3 = graph.findById('type')
      const item4 = graph.findById('code')

      //节点初始状态设置
      if (isView) {
        graph.setItemState(item1, 'disable', true)
        updataLabelCfg(item1, 'disable')
        graph.setItemState(item2, 'disable', false)
        updataLabelCfg(item2, 'nomal')
        graph.setItemState(item3, 'disable', true)
        updataLabelCfg(item3, 'disable')
        graph.setItemState(item4, 'disable', true)
        updataLabelCfg(item4, 'disable')
      } else {
        if (id) {
          graph.setItemState(item1, 'disable', true)
          updataLabelCfg(item1, 'disable')
          const ary = [item2, item3, item4]
          ary?.forEach((nodeItem) => {
            graph.setItemState(nodeItem, 'disable', false)
            const nodeStatus = nodeItem?._cfg?.states
            if (nodeStatus.includes('selected')) {
              updataLabelCfg(nodeItem, 'selected')
            } else {
              updataLabelCfg(nodeItem, 'nomal')
            }
          })
        } else {
          console.log('111111111-----')
          const model = {
            id: 'product',
            label: t('$产品$'),
          }
          graph.updateItem(item1, model)
          if (item1?._cfg?.states.includes('selected')) {
            graph.setItemState(item1, 'selected', true)
            updataLabelCfg(item1, 'selected')
          } else {
            graph.setItemState(item1, 'nomal', true)
            updataLabelCfg(item1, 'nomal')
          }
          graph.setItemState(item3, 'disable', true)
          updataLabelCfg(item3, 'disable')
          graph.setItemState(item4, 'disable', true)
          updataLabelCfg(item4, 'disable')
          setProductKey(undefined)
          setProductName(undefined)
          const model2 = {
            id: 'script',
            stateIcon: {
              show: true,
              img: '',
            },
          }
          graph?.updateItem(item2, model2)
          graph.refresh()
          graph.setItemState(item2, 'disable', true)
          updataLabelCfg(item2, 'disable')
        }
      }
    }
  }, [graph, id, isView, showModal, updataLabelCfg])
  useEffect(() => {
    if (graph && showModal) {
      const item1 = graph.findById('product')
      const item2 = graph.findById('script')
      const item3 = graph.findById('type')
      const item4 = graph.findById('code')
      if (!isView && !isAdd && id) {
        graph.setItemState(item1, 'disable', true)
        updataLabelCfg(item1, 'disable')
        graph.setItemState(item2, 'disable', false)
        updataLabelCfg(item2, 'nomal')
        graph.setItemState(item3, 'disable', false)
        updataLabelCfg(item3, 'nomal')
        graph.setItemState(item4, 'disable', false)
        updataLabelCfg(item4, 'nomal')
      }
    }
  }, [graph, id, isAdd, isView, showModal, updataLabelCfg])
  const onChangeProduct = useCallback(
    (e: RadioChangeEvent) => {
      setProductKey(e.target.value)
      const name = productList?.filter((item) => item.value === e.target.value)?.[0]?.label
      setProductName(name)
      const scriptItem = graph.findById('script')
      graph.setItemState(scriptItem, 'disable', false)
      updataLabelCfg(scriptItem, 'nomal')
      const reg = /[\u4e00-\u9fa5]/g
      const result = reg.test(name) ? name.match(reg).join('') : ''
      // 字符串中包含的中文个数
      console.log(result.length)
      const nameShow =
        result.length > 8
          ? name?.length > 11
            ? name.slice(0, 11) + '...'
            : name
          : name?.length > 13
          ? name.slice(0, 13) + '...'
          : name
      const model = {
        id: 'product',
        label: nameShow,
        status: 'nomal',
      }
      const item = graph.findById('product')
      graph.updateItem(item, model)
    },
    [graph, productList, updataLabelCfg],
  )

  //更新脚本和保存日期
  const updataScriptData = useCallback(async () => {
    if (!id) return
    const res: any = await PlugsApi.getPluginDetail({
      id: id,
    })
    setEncodeScriptCode(res.data?.encodeScript)
    setEncodeScriptData(res.data?.encodeScript)
    setDecodeScriptCode(res.data?.decodeScript)
    setDecodeScriptData(res.data?.decodeScript)
    setSaveScriptTs(res.data?.lastSaveTs)
    setProductKey(res.data?.productKey)
    const name = productList?.filter((item) => item.value === res.data?.productKey)?.[0]?.label
    setProductName(name)
    const reg = /[\u4e00-\u9fa5]/g
    const result = reg.test(name) ? name.match(reg).join('') : ''
    // 字符串中包含的中文个数
    console.log(result.length)
    const nameShow =
      result.length > 8
        ? name?.length > 11
          ? name.slice(0, 11) + '...'
          : name
        : name?.length > 13
        ? name.slice(0, 13) + '...'
        : name
    const model = {
      id: 'product',
      label: nameShow,
      status: 'nomal',
    }
    const item = graph.findById('product')
    graph.updateItem(item, model)
    const model2 = {
      id: 'script',
      status: 'nomal',
      stateIcon: {
        show: true,
        img: okIcon,
      },
    }
    const item2 = graph.findById('script')
    graph.updateItem(item2, model2)
  }, [graph, id, productList])

  //保存脚本
  const onSavaPlugin = useCallback(() => {
    if (!encodeScriptData || !decodeScriptData || !productKey) return
    const params = {
      encodeScript: encodeScriptData,
      decodeScript: decodeScriptData,
      productKey: productKey,
      id,
    }
    onSubmit?.({
      param: params,
      success: () => {
        updataScriptData()
        const item1 = graph.findById('product')
        const item2 = graph.findById('script')
        const item3 = graph.findById('type')
        const item4 = graph.findById('code')
        graph.setItemState(item3, 'disable', false)
        graph.setItemState(item4, 'disable', false)
        const ary = [item2, item3, item4]
        ary?.forEach((nodeItem) => {
          graph.setItemState(nodeItem, 'disable', false)
          const nodeStatus = nodeItem?._cfg?.states
          if (nodeStatus.includes('selected')) {
            updataLabelCfg(nodeItem, 'selected')
          } else {
            updataLabelCfg(nodeItem, 'nomal')
          }
        })

        //保存成功的时候
        graph.setItemState(item1, 'selected', false)
        graph.setItemState(item1, 'disable', true)
        updataLabelCfg(item1, 'disable')
        setSelectNode((p: string) => {
          if (p === 'product') {
            graph.setItemState(item2, 'selected', true)
            updataLabelCfg(item2, 'selected')
            return 'script'
          } else {
            return p
          }
        })
        setTimeout(() => {
          graph.changeSize(
            ref.current?.parentNode?.clientWidth,
            ref.current?.parentNode?.clientHeight,
          )
          // todo 将图移动到画布中心位置
          graph.fitCenter()
        }, 20)
      },
      error: () => {
        const item1 = graph.findById('product')
        const item2 = graph.findById('script')
        const model = {
          id: 'product',
          label: t('$产品$'),
        }
        graph.updateItem(item1, model)
        graph.setItemState(item2, 'disable', true)
        graph.setItemState(item2, 'selected', false)
        updataLabelCfg(item2, 'disable')
        graph.setItemState(item1, 'selected', true)
        updataLabelCfg(item1, 'selected')
        setSelectNode('product')
        setProductKey(undefined)
        setProductName(undefined)
        setTimeout(() => {
          graph.changeSize(
            ref.current?.parentNode?.clientWidth,
            ref.current?.parentNode?.clientHeight,
          )
          // todo 将图移动到画布中心位置
          graph.fitCenter()
        }, 20)
      },
    })
  }, [
    decodeScriptData,
    encodeScriptData,
    graph,
    id,
    onSubmit,
    productKey,
    updataLabelCfg,
    updataScriptData,
  ])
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

  /* 判断是否为16进制 */
  function checkhex(hexvalue: string) {
    const reghex = /[A-Fa-f0-9]/g
    if (reghex.test(hexvalue)) {
      return true
    } else {
      return false
    }
  }
  const onDebugPlugin = useCallback(async () => {
    if (!id || !codeInput || !encodeScriptData || !decodeScriptData) return
    if (type === 'ENCODE') {
      //编码需为json字符串
      const str = codeInput
      if (!isJSON(str)) {
        message.error(t('$编码输入参数需为json格式字符串$'))
        return
      }
    }
    if (type === 'DECODE') {
      //解码需为hex字符串
      const str = codeInput
      if (!checkhex(str)) {
        message.error(t('$解码输入参数需为hex字符串$'))
        return
      }
    }
    const param = {
      id,
      encodeScript: encodeScriptData,
      decodeScript: decodeScriptData,
      type,
      encodeInput: type === 'ENCODE' ? codeInput : undefined,
      decodeInput: type === 'DECODE' ? codeInput : undefined,
    }
    const res: any = await PlugsApi.debugTag(param)
    if (res.code === 200) {
      setResuleInput(res.data)
      setIsDebugOk(true)
    } else {
      setResuleInput('')
      setIsDebugOk(false)
    }
  }, [codeInput, decodeScriptData, encodeScriptData, id, isJSON, type])

  //部署
  const onDeployPlugin = useCallback(async () => {
    if (!isDebugOk || !id || !codeInput || !encodeScriptData || !decodeScriptData) return
    const param = {
      id,
      encodeScript: encodeScriptData,
      decodeScript: decodeScriptData,
    }
    const res: any = await PlugsApi.deployTag(param)
    if (res.code === 200) {
      // updataScriptData()
      onCancel?.()
      updataPage?.()
    }
  }, [codeInput, decodeScriptData, encodeScriptData, id, isDebugOk, onCancel, updataPage])

  //默认值
  useEffect(() => {
    if (isAdd && !id) {
      setEncodeScriptCode(encode)
      setEncodeScriptData(encode)
      setDecodeScriptCode(decode)
      setDecodeScriptData(decode)
    } else {
      updataScriptData()
    }
  }, [form, id, isAdd, updataScriptData])
  useEffect(() => {
    if (!showModal) {
      setSaveScriptTs(undefined)
      setGraph(undefined)
      setSelectNode(undefined)
      setIsDebugOk(false)
      setcodeInput('')
      setResuleInput('')
      setProductKey(undefined)
      setProductName(undefined)
      setSearchVal('')
      setSearchKey('')
    } else {
      setType('DECODE')
    }
  }, [form, showModal])

  //产品搜索
  const productListShow = useMemo(() => {
    return productList?.filter((item) =>
      item.label?.toUpperCase()?.includes(searchKey?.toUpperCase()),
    )
  }, [productList, searchKey])
  return (
    <div
      className={styles.addplug}
      style={{
        display: showModal ? 'block' : 'none',
      }}
    >
      <div className={styles.top}>
        <Title text={`${isView ? t('$查看$') : !isAdd ? t('$编辑$') : t('$新增$')}${t('$插件$')}`}>
          <Space>
            <Button onClick={onCancel}>{t('$关闭$')}</Button>
          </Space>
        </Title>
      </div>
      <div className={styles.content}>
        <div className={styles.canvas}>
          <div id="mountNode" ref={ref} />
        </div>

        {selectNode && (
          <div className={styles.configuration}>
            {selectNode === 'product' && (
              <div className={styles.prodect}>
                <div className={styles.title}>{t('$选择产品$')}</div>
                <Input.Search
                  value={searchVal}
                  onSearch={(v) => setSearchKey(v)}
                  onChange={(e) => setSearchVal(e.target.value)}
                  placeholder={t('$请输入产品名称$')}
                  style={{
                    width: '100%',
                    marginBottom: '20px',
                  }}
                  maxLength={30}
                  allowClear
                />
                <div className={styles.productList}>
                  <RadioGroup
                    name="codeType"
                    value={productKey}
                    onChange={onChangeProduct}
                    disabled={!!id}
                  >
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
            )}

            {selectNode === 'script' && (
              <>
                <div className={styles.subTitle}>
                  <span
                    style={{
                      marginRight: '6px',
                    }}
                  >
                    {t('$插件脚本$')}
                  </span>
                  <Tooltip
                    placement="right"
                    title={t(
                      '$编解码插件用于二进制码流和Json结构体的转换或Json之间的转换，以实现设备数据解析$',
                    )}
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

                <div className={styles.subTitle}>{t('$编码$')}</div>

                <Code
                  isView={isView}
                  code={encodeScriptCode}
                  visible={!!(selectNode === 'script')}
                  onChange={(v) => {
                    setEncodeScriptData(v)
                  }}
                />

                <div className={styles.subTitle}>{t('$解码$')}</div>

                <Code
                  isView={isView}
                  code={decodeScriptCode}
                  visible={!!(selectNode === 'script')}
                  onChange={(v) => {
                    setDecodeScriptData(v)
                  }}
                />

                <div className={styles.script}>
                  <div className={styles.date}>
                    {saveScriptTs && (
                      <span>
                        {t('$最近保存时间：$')}
                        {dayjs(saveScriptTs).format('YYYY-MM-DD HH:mm:ss')}
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}

            {selectNode === 'type' && (
              <>
                <div className={styles.title}>{t('$选择编解码调试方式$')}</div>
                <RadioGroup
                  name="codeType"
                  value={type}
                  onChange={(e: RadioChangeEvent) => {
                    setType(e.target.value)
                    setcodeInput('')
                    setResuleInput('')
                    setIsDebugOk(false)
                    const model = {
                      id: 'type',
                      label: e.target.value === 'ENCODE' ? t('$编码$') : t('$解码$'),
                      status: 'nomal',
                    }
                    const item = graph.findById('type')
                    graph.updateItem(item, model)
                  }}
                >
                  <Space direction="vertical">
                    <Radio value={'ENCODE'}>{t('$编码$')}</Radio>

                    <Radio value={'DECODE'}>{t('$解码$')}</Radio>
                  </Space>
                </RadioGroup>
              </>
            )}

            {selectNode === 'code' && (
              <div className={styles.code}>
                <div className={styles.title}>
                  {type === 'ENCODE' ? t('$编码调试数据$') : t('$解码调试数据$')}
                </div>
                <Input.TextArea
                  placeholder={
                    type === 'ENCODE'
                      ? t('$输入json字符串$')
                      : t(
                          '$输入HEX字符，如二进制[0x00,0x50,0x00,0x5a]对应的模拟输入数据为0050005a$',
                        )
                  }
                  rows={10}
                  disabled={isView}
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
                  rows={10}
                  disabled={isView}
                  readOnly
                  value={resultInput}
                  onChange={(e) => {
                    setResuleInput(e?.target?.value)
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className={styles.btns}>
        <Button
          type="primary"
          onClick={onSavaPlugin}
          disabled={!encodeScriptData || !decodeScriptData || !productKey || isView}
        >
          {t('$保存$')}
        </Button>
        <Tooltip
          placement="top"
          title={
            isView
              ? null
              : !id
              ? t('$请先保存插件脚本$')
              : !codeInput || !encodeScriptData || !decodeScriptData
              ? t('$请先输入插件脚本、模拟数据，选择模拟调试后再执行$')
              : null
          }
          color={'#579cf9'}
        >
          <div
            className={
              !id || !codeInput || !encodeScriptData || !decodeScriptData
                ? styles.disabled
                : styles.nomal
            }
          >
            <Button type="primary" onClick={onDebugPlugin}>
              {t('$调试$')}
            </Button>
          </div>
        </Tooltip>

        <Tooltip
          placement="top"
          title={
            isView
              ? null
              : !encodeScriptData || !decodeScriptData
              ? t('$请先输入插件脚本$')
              : !isDebugOk || !id || !codeInput
              ? t('$脚本调试成功后才可以部署到平台$')
              : null
          }
          color={'#579cf9'}
        >
          <div
            className={
              !isDebugOk || !id || !codeInput || !encodeScriptData || !decodeScriptData
                ? styles.disabled
                : styles.nomal
            }
          >
            <Button type="primary" onClick={onDeployPlugin}>
              {t('$部署$')}
            </Button>
          </div>
        </Tooltip>
      </div>
    </div>
  )
}
export default AddCavasModal
