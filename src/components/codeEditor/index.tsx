import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as monaco from 'monaco-editor'
import type Monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker'
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker'
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker'
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker'
// @ts-ignore
import { language as JavascriptLanguage } from 'monaco-editor/esm/vs/basic-languages/javascript/javascript.js'

interface CodeEditorProps {
  options?: Monaco.editor.IStandaloneEditorConstructionOptions
  value?: string
  onChange?: (value: string) => void
  onFocus?: () => void
  onBlur?: () => void
  onCursorChange?: (position: number) => void
  isView?: boolean
}

const CompletionLanguages = new Map([['javascript', JavascriptLanguage]])

window.MonacoEnvironment = {
  getWorker(_: any, label: string) {
    if (label === 'json') {
      return new jsonWorker()
    }
    if (['css', 'scss', 'less'].includes(label)) {
      return new cssWorker()
    }
    if (['html', 'handlebars', 'razor'].includes(label)) {
      return new htmlWorker()
    }
    if (['typescript', 'javascript'].includes(label)) {
      return new tsWorker()
    }
    return new editorWorker()
  },
}

const CodeEditor: React.ForwardRefRenderFunction<any, CodeEditorProps> = (
  {
    options = { language: 'javascript' },
    value,
    onChange,
    onFocus,
    onBlur,
    onCursorChange,
    isView,
  },
  ref,
) => {
  const editor = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null)

  const formatCode = () => {
    editor.current?.getAction('editor.action.formatDocument')?.run()
  }

  useEffect(() => {
    const dom = document.getElementById('code-editor')
    if (!dom || editor.current) {
      return
    }
    editor.current = monaco.editor.create(dom, {
      theme: 'vs',
      automaticLayout: true,
      wordWrap: 'on',
      readOnly: isView,
      scrollbar: {
        alwaysConsumeMouseWheel: false,
      },
      minimap: {
        enabled: false,
      },
      formatOnPaste: true,
      formatOnType: true,
      ...options,
    })

    editor.current.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyF, () => {
      formatCode()
    })

    editor.current?.onDidChangeModelContent(() => {
      console.log(editor.current?.getValue())
      onChange?.(editor.current?.getValue() || '')
    })
    editor.current?.onDidBlurEditorWidget(() => {
      console.log('blur')
      onBlur?.()
    })
    editor.current?.onDidFocusEditorWidget(() => {
      console.log('focus')
      onFocus?.()
    })
    editor.current?.onDidChangeCursorPosition((e) => {
      const position = editor.current?.getModel()?.getOffsetAt(e.position) || 0
      onCursorChange?.(position)
    })

    if (options.language && CompletionLanguages.has(options.language)) {
      monaco.languages.registerCompletionItemProvider(options.language, {
        provideCompletionItems: () => {
          const suggestions: any[] = []
          CompletionLanguages.get(options.language as string).keywords.forEach(
            (keyword: string) => {
              suggestions.push({
                label: keyword,
                kind: monaco.languages.CompletionItemKind.Keyword,
                insertText: keyword,
              })
            },
          )
          return {
            suggestions,
          }
        },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, isView])

  useEffect(() => {
    return () => {
      editor.current?.dispose()
      editor.current = null
    }
  }, [])

  useEffect(() => {
    if (editor.current?.getValue() !== value) {
      editor.current?.setValue(value || '')
    }
  }, [value])

  useImperativeHandle(ref, () => ({
    formatCode,
  }))
  return (
    <div
      id="code-editor"
      style={{
        height: '100%',
        width: '100%',
        border: '1px solid #eee',
      }}
    />
  )
}
export default forwardRef(CodeEditor)
