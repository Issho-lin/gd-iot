import React, { useState, useEffect } from 'react'
import styles from './style.module.less'

const ThinkingDots: React.FC = () => {
  const [dots, setDots] = useState('')

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => {
        if (prev.length >= 3) return ''
        return prev + '•'
      })
    }, 500)

    return () => clearInterval(interval)
  }, [])

  return <div className={styles.thinking}>思考中 {dots}</div>
}

export default ThinkingDots
