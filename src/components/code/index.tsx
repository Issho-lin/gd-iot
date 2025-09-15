/*
 * @Author: linqibin
 * @Date: 2022-12-12 11:30:41
 * @LastEditors: linqibin
 * @LastEditTime: 2025-03-13 09:33:31
 * @Description:
 *
 * Copyright (c) 2022 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
import CodeMirror from 'codemirror'
// base style
import 'codemirror/lib/codemirror.css'
// theme css
import 'codemirror/theme/idea.css'
// language
// import 'codemirror/mode/vue/vue.js'
import 'codemirror/mode/javascript/javascript.js'
// 代码折叠
import 'codemirror/addon/fold/foldgutter.css'
import 'codemirror/addon/fold/foldcode.js'
import 'codemirror/addon/fold/foldgutter.js'
import 'codemirror/addon/fold/brace-fold.js'
import 'codemirror/addon/fold/comment-fold.js'
// 括号匹配
import 'codemirror/addon/edit/matchbrackets.js'
// 代码提示
import 'codemirror/addon/hint/javascript-hint.js'
import 'codemirror/addon/hint/show-hint.js'
import 'codemirror/addon/hint/show-hint.css'

import './index.module.less'

import { useEffect, useRef } from 'react'

interface IP {
  code?: string
  isView: boolean
  visible?: boolean
  onChange?: (v: any) => void
}

const Code: React.FC<IP> = ({ code, isView, onChange, visible = true }) => {
  const editor = useRef<CodeMirror.EditorFromTextArea | null>(null)
  const codeRef = useRef<HTMLTextAreaElement | null>(null)
  useEffect(() => {
    if (!codeRef.current || editor.current) {
      return
    }

    editor.current = CodeMirror.fromTextArea(codeRef.current, {
      mode: { name: 'text/javascript' },
      lineNumbers: true,
      theme: 'idea',
      lineWrapping: true,
      foldGutter: true,
      gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
      matchBrackets: true,
      readOnly: isView,
      hintOptions: {
        completeSingle: false,
        hint: CodeMirror.hint.javascript,
      },
      extraKeys: {
        'Ctrl-Space': 'autocomplete',
      },
    })
  }, [codeRef, isView])

  useEffect(() => {
    if (!code) {
      return
    }
    editor.current?.setValue(code)
  }, [code])

  useEffect(() => {
    if (!editor.current) {
      return
    }
    editor.current.on('change', (ins) => {
      console.log(ins.getValue())
      onChange?.(ins.getValue())
    })
    editor.current.on('inputRead', (cm) => {
      if (!cm.state.completionActive) {
        CodeMirror.commands.autocomplete(cm, undefined, {
          completeSingle: false,
          alignWithWord: true, // 对齐当前单词
        })
      }
    })
  }, [onChange])

  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        height: visible ? 'fit-content' : '0',
        overflow: 'hidden',
      }}
    >
      <textarea id={'code'} ref={codeRef} />
    </div>
  )
}
export default Code
